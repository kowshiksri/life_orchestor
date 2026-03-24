# [PROJECT_NAME]

A client-side quiz that builds you a personalised AI life orchestrator. Answer six sections of questions about your goals, schedule, projects, and preferences. Click Generate. Paste the output into Claude, ChatGPT, or Gemini. The AI produces a complete orchestrator system prompt — 3000 to 6000 words — tailored to your life. Paste that into a Project folder, type your opening keyword, and your orchestrator is live.

No accounts. No backend. No data leaves your browser.

## How to use

1. Open the app ([GitHub Pages URL placeholder])
2. Walk through the 6 sections — takes about 5 minutes
3. Click **Generate**
4. Copy the output
5. Paste it into your AI platform as a single message (instructions are shown on-screen)
6. The AI generates your orchestrator system prompt
7. Set that as your system prompt in a Project folder
8. Type your opening keyword to begin

## Setting up your Project folder

### Claude
1. Go to [claude.ai](https://claude.ai) and open **Projects** in the sidebar
2. Click **Create a project**
3. Name it after your orchestrator
4. Paste the generated system prompt into the **Project instructions** field
5. Start a new conversation inside that project

### ChatGPT
1. Go to [chatgpt.com](https://chatgpt.com) and open **Projects** in the sidebar
2. Create a new project
3. Name it after your orchestrator
4. Paste the generated system prompt into the project instructions
5. Start a new conversation inside that project

### Gemini
1. Go to [gemini.google.com](https://gemini.google.com) and open **Gems** in the sidebar
2. Create a new Gem
3. Name it after your orchestrator
4. Paste the generated system prompt as the Gem's system instructions
5. Start a conversation with that Gem
6. **Important:** Gemini Gems have no persistent memory. Your generated prompt includes a Google Sheets memory log workaround — follow those instructions to maintain session continuity.

## Supported integrations

| Integration | Claude Free | Claude Pro/Max/Team | ChatGPT Free | ChatGPT Plus/Pro/Team | Gemini Free | Gemini Advanced/Business |
|---|---|---|---|---|---|---|
| Notion | - | Yes | - | Yes | - | - |
| Google Calendar | - | Yes | - | Yes | Yes | Yes |
| Gmail | - | Yes | - | Yes | Yes | Yes |
| Google Sheets | - | Yes | - | Yes | Yes | Yes |
| Google Drive / Docs | - | Yes | - | Yes | Yes | Yes |
| Upload project files | Yes | Yes | Yes | Yes | - | - |

Most integrations require a paid plan. Free plan users can still generate an orchestrator — it will use in-chat memory and manual session summaries.

## Modifying your orchestrator after first use

The generated system prompt is organised into clearly labelled sections with `═══` dividers. To modify it:

- **Change your schedule:** Edit the WEEKLY SCHEDULE section directly
- **Add or remove a project:** Edit the PROJECT ENTRIES section and update the PROJECT ROTATION if applicable
- **Adjust the personality:** Edit the PERSONALITY block — change the example lines and tone description
- **Add an integration:** Add a new section following the format of existing integration sections
- **Change keywords:** Find and replace your open/close keywords throughout the prompt

Do not rewrite the whole prompt — make surgical edits to the relevant section.

## Notes

- **Obsidian:** Not currently supported via cloud AI connectors. If you use Obsidian for notes, you can upload relevant files to your Project folder manually.
- **Offline use:** After the first load, the app works offline (HTML and JS are cached by the browser).
- **Privacy:** Fully client-side. No data is sent anywhere. No cookies. No tracking.

## Credit

VERA by Kowshik Srivatsan is the reference implementation that inspired the structure and depth of generated orchestrators.
