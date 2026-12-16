import type { Mode, ResultCardSpec, WordBank } from "./types";
import type { SessionState } from "./core/session";
import {
  finishSession,
  handleBackspace,
  handleLetter,
  startSession,
  tick,
} from "./core/session";
import { buildResultSpec } from "./core/result";
import {
  addCustomBank,
  allBanks,
  deleteCustomBank,
  loadCicadaDuration,
  loadCustomBanks,
  loadSelectedBankId,
  resolveBank,
  saveCicadaDuration,
  saveSelectedBankId,
} from "./core/storage";
import { BUILTIN_BANK_ID, getBuiltinBank } from "./data/default-bank";
import { clear } from "./ui/dom";
import { openImportDialog } from "./ui/import-dialog";
import { createResultsView } from "./ui/results";
import { createStartView } from "./ui/start";
import { showToast } from "./ui/toast";
import { createTypingView, type TypingView } from "./ui/typing";

export class App {
  private readonly root: HTMLElement;
  private customBanks: WordBank[] = [];
  private selectedBankId = BUILTIN_BANK_ID;
  private cicadaDurationMs = loadCicadaDuration();
  private session: SessionState | null = null;
  private typingView: TypingView | null = null;
  private loopId: number | null = null;
  private lastMode: Mode = "cicada";
  private imeWarned = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.customBanks = loadCustomBanks();
    this.selectedBankId = loadSelectedBankId();
    this.renderStart();
  }

  private banks(): WordBank[] {
    return allBanks(this.customBanks);
  }

  private activeBank(): WordBank {
    return resolveBank(this.banks(), this.selectedBankId);
  }

  private renderStart(): void {
    this.stopLoop();
    this.typingView?.destroy();
    this.typingView = null;
    this.session = null;
    const banks = this.banks();
    const bank = resolveBank(banks, this.selectedBankId);
    if (bank.id !== this.selectedBankId) {
      this.selectedBankId = bank.id;
      saveSelectedBankId(bank.id);
    }

    const view = createStartView({
      banks,
      selectedBankId: this.selectedBankId,
      cicadaDurationMs: this.cicadaDurationMs,
      onStart: (mode) => this.startMode(mode),
      onCicadaDurationChange: (ms) => {
        this.cicadaDurationMs = ms;
        saveCicadaDuration(ms);
        this.renderStart();
      },
      onSelectBank: (id) => {
        this.selectedBankId = id;
        saveSelectedBankId(id);
        this.renderStart();
      },
      onImport: () => this.openImport(),
      onDeleteBank: (id) => this.removeBank(id),
    });
    clear(this.root);
    this.root.append(view);
  }

  private openImport(): void {
    openImportDialog({
      onImported: (bank) => {
        this.customBanks = addCustomBank(bank);
        this.selectedBankId = bank.id;
        saveSelectedBankId(bank.id);
        this.renderStart();
      },
    });
  }

  private removeBank(id: string): void {
    const bank = this.customBanks.find((item) => item.id === id);
    if (bank === undefined) return;
    const confirmed = window.confirm(`确定删除词库「${bank.name}」吗？此操作不可撤销。`);
    if (!confirmed) return;
    this.customBanks = deleteCustomBank(id);
    if (this.selectedBankId === id) {
      this.selectedBankId = getBuiltinBank().id;
      saveSelectedBankId(this.selectedBankId);
    }
    showToast(`已删除「${bank.name}」`, "info");
    this.renderStart();
  }

  private startMode(mode: Mode): void {
    const bank = this.activeBank();
    if (bank.entries.length === 0) {
      showToast("当前词库没有词条，请先导入词库", "warn");
      return;
    }
    this.lastMode = mode;
    this.imeWarned = false;
    this.session = startSession(bank.entries, mode, Date.now(), {
      durationMs: this.cicadaDurationMs,
    });
    this.renderTyping();
  }

  private renderTyping(): void {
    this.stopLoop();
    this.typingView?.destroy();
    const session = this.session;
    if (session === null) return;

    const view = createTypingView({
      session,
      onLetter: (char) => this.letter(char),
      onBackspace: () => this.backspace(),
      onExit: () => this.renderStart(),
      onRestart: () => this.startMode(this.lastMode),
      onComposition: () => {
        if (this.imeWarned) return;
        this.imeWarned = true;
        showToast("检测到输入法联想，请关闭联想并使用英文键盘", "warn");
      },
      onBlockedPaste: () => showToast("别粘贴啦，一个字母一个字母地敲", "warn"),
    });
    this.typingView = view;
    clear(this.root);
    this.root.append(view.root);
    this.startLoop();
    view.focus();
  }

  private letter(char: string): void {
    if (this.session === null) return;
    this.session = handleLetter(this.session, char, Date.now());
    this.afterInput();
  }

  private backspace(): void {
    if (this.session === null) return;
    this.session = handleBackspace(this.session, Date.now());
    this.afterInput();
  }

  private afterInput(): void {
    if (this.session === null) return;
    if (this.session.status === "finished") {
      this.showResults();
      return;
    }
    this.typingView?.update(this.session, Date.now());
  }

  private startLoop(): void {
    this.stopLoop();
    this.loopId = window.setInterval(() => {
      if (this.session === null || this.session.status !== "running") return;
      const now = Date.now();
      this.session = tick(this.session, now);
      this.typingView?.update(this.session, now);
      if (this.session.status === "finished") this.showResults();
    }, 100);
  }

  private stopLoop(): void {
    if (this.loopId !== null) {
      window.clearInterval(this.loopId);
      this.loopId = null;
    }
  }

  private showResults(): void {
    this.stopLoop();
    if (this.session === null) return;
    if (this.session.status !== "finished") {
      this.session = finishSession(this.session, Date.now(), "time");
    }
    const spec: ResultCardSpec = buildResultSpec(this.session);
    const mode = this.session.mode;
    this.typingView?.destroy();
    this.typingView = null;

    const view = createResultsView({
      spec,
      onReplay: () => this.startMode(mode),
      onHome: () => this.renderStart(),
    });
    clear(this.root);
    this.root.append(view);
    this.session = null;
  }
}
