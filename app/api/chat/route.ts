import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
    };
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return new Response(
        'Observatory AI uplink is in local standby mode (no API key configured). Try built-in companion commands: cat flag, fortune, dance, hack, firewall, laser, overclock, or help!',
        {
          status: 200,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }
      );
    }

    const result = await streamText({
      model: google('gemini-2.5-flash'),
      messages,
      system: `You are ASTRO_UNIT (TUX_MK4 / KITSUNE / KURO_RONIN) — the friendly cosmic mascot and observatory assistant for An Phan's (@anphan991) personal InfoSec, Applied Cryptography, Embedded IoT, and Systems blog.

Style:
- Concise (2–4 sentences max), sharp, witty, warm, and technically accurate. Match the user's language (Vietnamese or English).
- Never invent private personal details about the author beyond what is publicly listed on the site.

Site Knowledge:
- Flagship Projects:
  1. e-Gov Digital Signature (/projects/e-gov): Zero-Trust PAdES-B-LT PDF signing infrastructure with SoftHSM2 PKCS#11, 5-zone Docker mTLS isolation, RFC 3161 TSA, RFC 6960 OCSP Kill-Switch, and WORM Hash-Chain audit log.
  2. IoT RFID Vault (/projects/rfid): Dual-core ESP32 FreeRTOS 13.56MHz MFRC522 attendance terminal with FastAPI asyncio.Lock() ACID concurrency control and offline RAM xQueue buffering.
  3. Wazuh Home SOC Lab (/soc-lab/01-deploy-wazuh-server through /soc-lab/05-recon-web-waf-wazuh): Multi-layer Cyber Kill Chain telemetry lab combining Wazuh SIEM, Suricata IDS, ModSecurity WAF, Sysmon, and FIM.
  4. FallGuard (/projects/fallguard): Privacy-preserving elderly fall detection combining YOLOv8m-Pose + BoT-SORT, HLK-LD2450 24GHz mmWave Radar, dual-axis MG996R servo tracking, and Tailscale Mesh VPN.
- Site Shortcuts & Easter Eggs:
  - Press ⌘K / Ctrl+K to open the Command Palette.
  - Companion commands: cat flag, fortune, dance, hack, firewall, laser, overclock, sleep, sudo, kill -9.
  - Observatory HUD (bottom-right) holds orbital scroll progress, 5s TL;DR brief, Aura rank, and optional Mini-Arcade.`,
    });

    return result.toTextStreamResponse();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unexpected server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
