import {Registry, type IRegistry, Config, MemoryFile, type Version as VersionType, Version, Issue, type IConfiguration } from "@abaplint/core";
import {Transpiler, type IOutput, type IOutputFile} from "@abaplint/transpiler";
import {ABAP, MemoryConsole} from "@abaplint/runtime";

type RunResult = {
  output: string;
  outputLines: string[];
  jsCode: string;
  diagnostics: Issue[];
  wrapped: boolean;
};


const DEFAULT_CODE: Record<VersionType, string> = {
  "v757": `DATA(lv_name) = |ABAP World|.
WRITE |Hello, { lv_name }!|.`,
  "v754": `DATA lv_name TYPE string.
lv_name = 'ABAP World'.
WRITE: 'Hello,', lv_name, '!'.`,
  [Version.OpenABAP]: "",
  [Version.v700]: "",
  [Version.v702]: "",
  [Version.v740sp02]: "",
  [Version.v740sp05]: "",
  [Version.v740sp08]: "",
  [Version.v750]: "",
  [Version.v751]: "",
  [Version.v752]: "",
  [Version.v753]: "",
  [Version.v755]: "",
  [Version.v756]: "",
  [Version.v758]: "",
  [Version.Cloud]: ""
};

export { Version, Issue };

export class AbapTranspilerService {

  private version: VersionType;
  private files: MemoryFile[];
  private reg: IRegistry;
  private issues: Issue[];

  constructor(version: VersionType = Version.v757) {
    this.version = version;
    this.reg = new Registry();
    this.files = [];
    this.issues = [];

    const defaultConf = Config.getDefault().get();
    this.addFile("abaplint.json", JSON.stringify(defaultConf, undefined, 2));
    if (this.version !== Version.v757) {
      const conf = JSON.parse(JSON.stringify(defaultConf));
      conf.syntax.version = this.version;
      this.updateConfig(JSON.stringify(conf, undefined, 2));
    }
  }

  static defaultCode(v: VersionType): string {
    return DEFAULT_CODE[v];
  }

  getConfig(): IConfiguration {
    return this.reg.getConfig();
  }

  updateConfig(contents: string) {
    try {
      const conf = new Config(contents);
      this.reg.setConfig(conf).parse();
    } catch {
      return;
    }
  }

  public addOrUpdateFile(filename: string, contents: string) {
    const existing = this.files.find(f => f.getFilename() === "file:///" + filename);
    if (existing) {
      this.updateFile(filename, contents);
    } else {
      this.addFile(filename, contents);
    }
  }

  public updateFile(filename: string, contents: string) {
    if (filename === "file:///abaplint.json") {
      this.updateConfig(contents);
    } else {
      const file = new MemoryFile("file:///" + filename, contents);
      this.reg.updateFile(file);
      const index = this.files.findIndex(f => f.getFilename() === "file:///" + filename);
      if (index !== -1) {
        this.files[index] = file;
      } else {
        this.files.push(file);
      }
    }
    this.update();
  }

  public addFile(filename: string, contents: string) {
    const file = new MemoryFile("file:///" + filename, contents);
    if (file.getFilename() === "file:///abaplint.json") {
      this.updateConfig(contents);
    } else {
      this.reg.addFile(file);
    }
    this.files.push(file);
    this.update();
  }

  private update() {
    this.reg.parse();
  }

  /**
   * Returns true when the code has top-level inline DATA(var) declarations but
   * no top-level FORM/CLASS/METHOD definitions. In that case the transpiler
   * cannot produce correct `let` hoisting, so we wrap transparently.
   */
  private needsFormWrap(code: string): boolean {
    let scopeDepth = 0;
    let hasTopLevelInlineData = false;
    let hasTopLevelScope = false;

    for (const rawLine of code.split('\n')) {
      const line = rawLine.trim().toUpperCase();
      const atTop = scopeDepth === 0;

      if (/^FORM\s/.test(line) || /^METHOD\s/.test(line) || /^CLASS\s/.test(line) || /^FUNCTION-POOL/.test(line)) {
        if (atTop) hasTopLevelScope = true;
        scopeDepth++;
      } else if (/^ENDFORM\b/.test(line) || /^ENDMETHOD\b/.test(line) || /^ENDCLASS\b/.test(line)) {
        if (scopeDepth > 0) scopeDepth--;
      }

      if (atTop && /\bDATA\s*\(/.test(line)) {
        hasTopLevelInlineData = true;
      }
    }

    return hasTopLevelInlineData && !hasTopLevelScope;
  }

  private async execute(transpilerOutput: IOutput, entryFilename?: string): Promise<Omit<RunResult, "wrapped">> {
    if (!transpilerOutput.objects.length) {
      throw new Error("Transpilation produced no output.");
    }
    let entry: IOutputFile = transpilerOutput.objects[0];
    if (entryFilename) {
      const uri = "file:///" + entryFilename.replace(/\.abap$/, ".mjs");
      const found = transpilerOutput.objects.find((o: IOutputFile) => o.filename === uri);
      if (!found) throw new Error(`Entry file "${entryFilename}" not found in transpiler output.`);
      entry = found;
    }
    const jsCode: string = entry.chunk.getCode();
    const abap = new ABAP({ console: new MemoryConsole() });
    const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
    await new AsyncFn("abap", jsCode)(abap);
    const output: string = abap.console.get();
    return {
      output,
      outputLines: output ? output.split("\n") : [],
      jsCode,
      diagnostics: [],
    };
  }

  async runFiles(entryFilename?: string): Promise<RunResult> {
    if (entryFilename) {
      const fileEntry = this.files.find(f => f.getFilename() === "file:///" + entryFilename);
      if (fileEntry && this.needsFormWrap(fileEntry.getRaw())) {
        const formName = "abap_inline_main";
        const wrapped = `PERFORM ${formName}.\n\nFORM ${formName}.\n${fileEntry.getRaw()}\nENDFORM.\n`;

        const tempReg = new Registry();
        tempReg.setConfig(this.reg.getConfig());
        for (const f of this.files) {
          if (f.getFilename() === "file:///abaplint.json") continue;
          if (f.getFilename() === "file:///" + entryFilename) {
            tempReg.addFile(new MemoryFile("file:///" + entryFilename, wrapped));
          } else {
            tempReg.addFile(f);
          }
        }
        tempReg.parse();

        const transpilerOutput = await new Transpiler().run(tempReg);
        return { ...await this.execute(transpilerOutput, entryFilename), wrapped: true };
      }
    }

    const transpilerOutput = await new Transpiler().run(this.reg);
    return { ...await this.execute(transpilerOutput, entryFilename), wrapped: false };
  }

  checkErrors(): Issue[] {
    this.reg.parse();
    this.issues = [...this.reg.findIssues()];
    return this.issues;
  }

  checkAll(): boolean {
    return this.issues.length === 0;
  }

  toUri(entryFilename: string): string {
    if (entryFilename.startsWith("file:///")) {
      return entryFilename;
    }
    return "file:///" + entryFilename;
  }

}
