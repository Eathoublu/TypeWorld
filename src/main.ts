import "./styles.css";
import { App } from "./app";
import { loadBuiltinBank } from "./data/default-bank";

const root = document.querySelector<HTMLElement>("#app");
if (root === null) {
  throw new Error("找不到 #app 容器");
}

async function bootstrap(): Promise<void> {
  await loadBuiltinBank();
  new App(root as HTMLElement);
}

void bootstrap();
