import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const url = new URL(req.url);
    const format = url.searchParams.get("format") || body.format || "preview";

    const projectRoot = process.cwd();
    const scriptPath = path.join(projectRoot, "scripts", "gerar_proposta.py");
    const tempDir = path.join(projectRoot, "public", "temp-propostas");

    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const payloadFile = path.join(
      tempDir,
      `payload_${Date.now()}_${Math.random().toString(36).substring(7)}.json`
    );

    fs.writeFileSync(payloadFile, JSON.stringify(body, null, 2), "utf-8");

    // Executar script Python
    const { stdout, stderr } = await execFileAsync(
      "python",
      [scriptPath, payloadFile, format],
      { cwd: projectRoot, timeout: 60000 }
    );

    // Limpar arquivo temporário de payload
    try {
      if (fs.existsSync(payloadFile)) {
        fs.unlinkSync(payloadFile);
      }
    } catch {
      // ignore
    }

    if (stderr && !stdout) {
      console.error("Python generator error:", stderr);
      return NextResponse.json(
        { status: "error", message: stderr },
        { status: 500 }
      );
    }

    const result = JSON.parse(stdout.trim());
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("API /api/gerar-proposta error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: error?.message || "Erro ao processar proposta",
      },
      { status: 500 }
    );
  }
}
