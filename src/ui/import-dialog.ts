import type { ImportResult, WordBank } from "../types";
import { createCustomBank } from "../core/storage";
import { parseWordBank } from "../core/wordbank";
import { h } from "./dom";
import { showToast } from "./toast";

export interface ImportDialogOptions {
  onImported: (bank: WordBank) => void;
}

const EXAMPLE = `# 每行一条：汉字 + 空格 + 拼音，ü 写成 v
编程 bian cheng
数据结构 shu ju jie gou
分辨率 fen bian lv`;

export function openImportDialog(options: ImportDialogOptions): void {
  const nameInput = h("input", {
    class: "text-input",
    attrs: {
      type: "text",
      placeholder: "给词库起个名字",
      maxlength: "24",
      autocomplete: "off",
    },
  });

  const textarea = h("textarea", {
    class: "bank-textarea",
    attrs: {
      rows: "9",
      placeholder: EXAMPLE,
      spellcheck: "false",
      autocapitalize: "off",
    },
  });

  const feedback = h("div", { class: "import-feedback", attrs: { "aria-live": "polite" } });
  const fileInput = h("input", {
    class: "file-input",
    attrs: { type: "file", accept: ".txt,.json,text/plain,application/json" },
  });

  const primary = h("button", {
    class: "btn btn--primary",
    text: "校验词库",
    attrs: { type: "button" },
  });
  const cancel = h("button", {
    class: "btn btn--ghost",
    text: "取消",
    attrs: { type: "button" },
  });

  let validated: ImportResult | null = null;

  const resetValidation = (): void => {
    validated = null;
    primary.textContent = "校验词库";
  };

  const renderFeedback = (result: ImportResult): void => {
    feedback.replaceChildren();
    const summary = h("div", {
      class: result.issues.length > 0 ? "import-summary is-warn" : "import-summary is-ok",
    }, [
      h("strong", { text: `有效词条 ${result.entries.length} 条` }),
      result.issues.length > 0
        ? h("span", { text: `另有 ${result.issues.length} 条需要修正` })
        : h("span", { text: "格式全部正确" }),
    ]);
    feedback.append(summary);

    if (result.issues.length > 0) {
      const list = h("ul", { class: "issue-list" });
      result.issues.slice(0, 8).forEach((issue) => {
        list.append(
          h("li", {}, [
            h("span", { class: "issue-line", text: issue.line > 0 ? `第 ${issue.line} 行` : "文件" }),
            h("span", { class: "issue-msg", text: issue.message }),
            issue.raw.length > 0
              ? h("code", { class: "issue-raw", text: issue.raw.slice(0, 48) })
              : null,
          ]),
        );
      });
      if (result.issues.length > 8) {
        list.append(h("li", { class: "issue-more", text: `还有 ${result.issues.length - 8} 条问题未显示` }));
      }
      feedback.append(list);
    }
  };

  const save = (result: ImportResult): void => {
    const bank = createCustomBank(nameInput.value, result.entries);
    options.onImported(bank);
    showToast(`已导入「${bank.name}」${bank.entries.length} 条词条`, "success");
    dialog.close();
    dialog.remove();
  };

  primary.addEventListener("click", () => {
    if (validated !== null) {
      save(validated);
      return;
    }
    const result = parseWordBank(textarea.value);
    renderFeedback(result);
    if (result.entries.length === 0) {
      primary.textContent = "重新校验";
      showToast("没有可用的词条，请检查格式", "warn");
      return;
    }
    if (result.issues.length === 0) {
      save(result);
      return;
    }
    validated = result;
    primary.textContent = `只导入 ${result.entries.length} 条有效词条`;
  });

  textarea.addEventListener("input", resetValidation);
  nameInput.addEventListener("input", resetValidation);

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file === undefined) return;
    if (file.size > 512 * 1024) {
      showToast("文件太大啦，请控制在 512KB 以内", "warn");
      fileInput.value = "";
      return;
    }
    void file.text().then((text) => {
      textarea.value = text;
      if (nameInput.value.trim().length === 0) {
        nameInput.value = file.name.replace(/\.(txt|json)$/i, "");
      }
      resetValidation();
      feedback.replaceChildren();
      showToast(`已读取 ${file.name}`, "info");
    });
    fileInput.value = "";
  });

  const close = (): void => {
    dialog.close();
    dialog.remove();
  };
  cancel.addEventListener("click", close);

  const dialog = h(
    "dialog",
    { class: "import-dialog", attrs: { "aria-labelledby": "import-title" } },
    [
      h("div", { class: "dialog-card" }, [
        h("div", { class: "dialog-head" }, [
          h("h2", { class: "dialog-title", text: "导入词库", attrs: { id: "import-title" } }),
          h("button", {
            class: "icon-btn icon-btn--round",
            text: "×",
            attrs: { type: "button", "aria-label": "关闭导入窗口" },
            on: { click: close },
          }),
        ]),
        h("p", { class: "dialog-desc", text: "支持逐行文本或 JSON，导入前会自动校验每一条。" }),
        h("label", { class: "field" }, [
          h("span", { class: "field-label", text: "词库名称" }),
          nameInput,
        ]),
        h("div", { class: "field" }, [
          h("div", { class: "field-head" }, [
            h("span", { class: "field-label", text: "词条内容" }),
            h("label", { class: "file-btn" }, [
              h("span", { text: "选择文件" }),
              fileInput,
            ]),
          ]),
          textarea,
        ]),
        h("pre", { class: "format-example", text: EXAMPLE }),
        feedback,
        h("div", { class: "dialog-actions" }, [cancel, primary]),
      ]),
    ],
  );

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });

  document.body.append(dialog);
  dialog.showModal();
  textarea.focus();
}
