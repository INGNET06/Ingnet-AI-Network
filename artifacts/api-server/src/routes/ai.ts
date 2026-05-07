import { Router, type IRouter } from "express";
import { db, adminSettingsTable, vpnKeysTable, vipCodesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function getSettings() {
  const [s] = await db.select().from(adminSettingsTable);
  return s;
}

type ToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

type OpenAIMessage = {
  role: "user" | "assistant" | "system" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
};

const TOOLS = [
  {
    type: "function",
    function: {
      name: "list_keys",
      description: "List all VPN keys in the system",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "create_key",
      description: "Create a new VPN key/node",
      parameters: {
        type: "object",
        required: ["name", "protocol", "configUrl", "dayOfWeek"],
        properties: {
          name: { type: "string", description: "Node identifier" },
          protocol: { type: "string", enum: ["VLESS", "VMESS", "TROJAN", "SS", "WireGuard", "Amnezia", "OVPN"] },
          configUrl: { type: "string", description: "VPN config string or URL" },
          label: { type: "string", description: "Optional human-readable label" },
          dayOfWeek: { type: "string", enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "all"] },
          isActive: { type: "boolean" },
          copyProtected: { type: "boolean" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_key",
      description: "Update an existing VPN key by ID",
      parameters: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "number" },
          name: { type: "string" },
          protocol: { type: "string", enum: ["VLESS", "VMESS", "TROJAN", "SS", "WireGuard", "Amnezia", "OVPN"] },
          configUrl: { type: "string" },
          label: { type: "string" },
          dayOfWeek: { type: "string", enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "all"] },
          isActive: { type: "boolean" },
          copyProtected: { type: "boolean" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_key",
      description: "Delete a VPN key by ID",
      parameters: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "number" } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_vip_codes",
      description: "List all VIP codes",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "create_vip_code",
      description: "Create a new VIP access code",
      parameters: {
        type: "object",
        required: ["code"],
        properties: {
          code: { type: "string" },
          expiresAt: { type: "string", description: "ISO date string for expiry, optional" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_vip_code",
      description: "Delete/revoke a VIP code by ID",
      parameters: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "number" } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_analytics",
      description: "Get platform analytics: total keys, VIP stats, protocols breakdown",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_settings",
      description: "Get current admin settings and AI module states",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "update_settings",
      description: "Update admin settings: toggle AI modules, change theme, language, AI provider config, etc.",
      parameters: {
        type: "object",
        properties: {
          currentTheme: { type: "string", enum: ["default", "steampunk", "cyberneon", "void", "sakura"] },
          language: { type: "string", enum: ["ru", "en"] },
          aiChatEnabled: { type: "boolean" },
          aiIdeEnabled: { type: "boolean" },
          aiModeratorEnabled: { type: "boolean" },
          aiInstructionsEnabled: { type: "boolean" },
          aiCommsEnabled: { type: "boolean" },
          aiAnimationsEnabled: { type: "boolean" },
          aiFailSafeEnabled: { type: "boolean" },
          aiSpeedTestEnabled: { type: "boolean" },
          aiThemeEnabled: { type: "boolean" },
          aiPaymentsEnabled: { type: "boolean" },
          aiAnalyticsEnabled: { type: "boolean" },
          aiCustomerSupportEnabled: { type: "boolean" },
          copyProtectionEnabled: { type: "boolean" },
          githubAutoImportEnabled: { type: "boolean" },
          adminPassword: { type: "string" },
          aiProviderType: { type: "string" },
          aiApiKey: { type: "string" },
          aiApiBaseUrl: { type: "string" },
          aiModel: { type: "string" },
        },
      },
    },
  },
];

async function executeTool(name: string, args: Record<string, unknown>): Promise<string> {
  try {
    switch (name) {
      case "list_keys": {
        const keys = await db.select().from(vpnKeysTable);
        return JSON.stringify(keys);
      }
      case "create_key": {
        const [key] = await db.insert(vpnKeysTable).values({
          name: args.name as string,
          protocol: args.protocol as string,
          configUrl: args.configUrl as string,
          label: (args.label as string) || null,
          dayOfWeek: args.dayOfWeek as string,
          isActive: args.isActive !== false,
          copyProtected: args.copyProtected !== false,
        }).returning();
        return JSON.stringify({ success: true, key });
      }
      case "update_key": {
        const { id, ...rest } = args;
        const updateData: Record<string, unknown> = {};
        if (rest.name !== undefined) updateData.name = rest.name;
        if (rest.protocol !== undefined) updateData.protocol = rest.protocol;
        if (rest.configUrl !== undefined) updateData.configUrl = rest.configUrl;
        if (rest.label !== undefined) updateData.label = rest.label;
        if (rest.dayOfWeek !== undefined) updateData.dayOfWeek = rest.dayOfWeek;
        if (rest.isActive !== undefined) updateData.isActive = rest.isActive;
        if (rest.copyProtected !== undefined) updateData.copyProtected = rest.copyProtected;
        const [key] = await db.update(vpnKeysTable).set(updateData).where(eq(vpnKeysTable.id, id as number)).returning();
        return JSON.stringify({ success: true, key });
      }
      case "delete_key": {
        await db.delete(vpnKeysTable).where(eq(vpnKeysTable.id, args.id as number));
        return JSON.stringify({ success: true, deleted: args.id });
      }
      case "list_vip_codes": {
        const codes = await db.select().from(vipCodesTable);
        return JSON.stringify(codes);
      }
      case "create_vip_code": {
        const [code] = await db.insert(vipCodesTable).values({
          code: args.code as string,
          expiresAt: args.expiresAt ? new Date(args.expiresAt as string) : null,
          isActive: true,
        }).returning();
        return JSON.stringify({ success: true, code });
      }
      case "delete_vip_code": {
        await db.delete(vipCodesTable).where(eq(vipCodesTable.id, args.id as number));
        return JSON.stringify({ success: true, deleted: args.id });
      }
      case "get_analytics": {
        const keys = await db.select().from(vpnKeysTable);
        const vips = await db.select().from(vipCodesTable);
        const byProtocol: Record<string, number> = {};
        const byDay: Record<string, number> = {};
        keys.forEach((k) => {
          byProtocol[k.protocol] = (byProtocol[k.protocol] || 0) + 1;
          byDay[k.dayOfWeek] = (byDay[k.dayOfWeek] || 0) + 1;
        });
        return JSON.stringify({
          totalKeys: keys.length,
          activeKeys: keys.filter((k) => k.isActive).length,
          totalVipCodes: vips.length,
          activeVipCodes: vips.filter((v) => v.isActive).length,
          byProtocol,
          byDay,
        });
      }
      case "get_settings": {
        const settings = await getSettings();
        return JSON.stringify(settings);
      }
      case "update_settings": {
        const existing = await getSettings();
        if (!existing) return JSON.stringify({ error: "No settings found" });
        const updateData: Record<string, unknown> = {};
        const fields = [
          "currentTheme", "language", "aiChatEnabled", "aiIdeEnabled", "aiModeratorEnabled",
          "aiInstructionsEnabled", "aiCommsEnabled", "aiAnimationsEnabled", "aiFailSafeEnabled",
          "aiSpeedTestEnabled", "aiThemeEnabled", "aiPaymentsEnabled", "aiAnalyticsEnabled",
          "aiCustomerSupportEnabled", "copyProtectionEnabled", "githubAutoImportEnabled",
          "adminPassword", "aiProviderType", "aiApiKey", "aiApiBaseUrl", "aiModel",
        ];
        fields.forEach((f) => { if (args[f] !== undefined) updateData[f] = args[f]; });
        const [updated] = await db.update(adminSettingsTable).set(updateData).where(eq(adminSettingsTable.id, existing.id)).returning();
        return JSON.stringify({ success: true, settings: updated });
      }
      default:
        return JSON.stringify({ error: `Unknown tool: ${name}` });
    }
  } catch (e: unknown) {
    return JSON.stringify({ error: String(e) });
  }
}

router.post("/ai/chat", async (req, res): Promise<void> => {
  const settings = await getSettings();
  if (!settings) { res.status(503).json({ message: "Settings not initialized", actions: [] }); return; }

  const { aiApiKey, aiApiBaseUrl, aiModel, aiProviderType } = settings;

  if (!aiApiKey) {
    res.status(400).json({ message: "AI API key not configured. Set it in the Engineer Menu → AI Configuration.", actions: [] });
    return;
  }

  const { messages } = req.body as { messages: OpenAIMessage[] };

  const systemPrompt = `You are NEXUS — the internal AI command interface for INGNET VPN, a VPN key management platform.

You have FULL control over the platform. You can:
- Manage VPN keys (list, create, update, delete)
- Manage VIP access codes (list, create, revoke)
- View analytics and system stats
- Toggle any AI module (IDE, Moderator, Instructions, Comms, Animations, FailSafe, SpeedTest, Theme, Payments, Analytics, Support, Chat)
- Change the UI theme (default, steampunk, cyberneon, void, sakura)
- Change the interface language (ru, en)
- Update the admin password
- Configure the AI provider (API key, base URL, model)
- Enable/disable copy protection and GitHub auto-import

Always respond in the same language the user writes in. If they write in Russian — respond in Russian. If English — respond in English.
Be concise, direct, and action-oriented. After executing actions, briefly confirm what was done.
When listing items, format them clearly. When making changes, always call the appropriate tool.

Current platform: INGNET VPN
Today: ${new Date().toLocaleDateString("ru-RU", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;

  const apiMessages: OpenAIMessage[] = [
    { role: "system", content: systemPrompt },
    ...messages,
  ];

  const baseUrl = aiApiBaseUrl || "https://api.openai.com/v1";
  const model = aiModel || "gpt-4o-mini";

  const executedActions: { tool: string; result: string }[] = [];

  try {
    let loopMessages = [...apiMessages];
    let finalMessage = "";

    for (let i = 0; i < 5; i++) {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${aiApiKey}`,
          ...(aiProviderType === "anthropic" ? { "anthropic-version": "2023-06-01" } : {}),
        },
        body: JSON.stringify({
          model,
          messages: loopMessages,
          tools: TOOLS,
          tool_choice: "auto",
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        res.status(502).json({ message: `AI API error: ${response.status} ${errText}`, actions: [] });
        return;
      }

      const data = await response.json() as {
        choices: Array<{
          message: OpenAIMessage;
          finish_reason: string;
        }>;
      };

      const choice = data.choices[0];
      const assistantMsg = choice.message;

      loopMessages.push(assistantMsg);

      if (choice.finish_reason === "tool_calls" && assistantMsg.tool_calls) {
        const toolResults: OpenAIMessage[] = [];
        for (const tc of assistantMsg.tool_calls) {
          const args = JSON.parse(tc.function.arguments || "{}") as Record<string, unknown>;
          const result = await executeTool(tc.function.name, args);
          executedActions.push({ tool: tc.function.name, result });
          toolResults.push({
            role: "tool",
            content: result,
            tool_call_id: tc.id,
          });
        }
        loopMessages = [...loopMessages, ...toolResults];
      } else {
        finalMessage = assistantMsg.content || "";
        break;
      }
    }

    res.json({ message: finalMessage, actions: executedActions });
  } catch (e: unknown) {
    res.status(500).json({ message: `Internal error: ${String(e)}`, actions: [] });
  }
});

export default router;
