# skcreatesx — Widget Studio 

A public widget library, a dedicated customization workspace, and seven independent compact Notion widgets. All static: no backend, accounts, dependencies, or Notion database API required.

## Local preview
Extract the folder and run:
    node preview.cjs
Open http://localhost:8000/. If port 8000 is already in use on Windows PowerShell:
    $env:PORT=8765; node preview.cjs
Open http://localhost:8765/.

## GitHub Pages
Upload the CONTENTS of this folder into the repository root (not a parent folder). In the repository's Pages settings, choose the branch and root containing index.html. GitHub Pages availability depends on your repository visibility and plan. The public interface contains no developer setup instructions. All links use the repository-relative location, so custom domain and project paths both work.

## Public user workflow
1. Browse the library, swipe a card or use its arrows and dots to explore four styles.
2. Choose Customize. Use the large live preview, swipe/drag, arrow keys, arrows, dots or style buttons. The preview has wide and compact widths.
3. Edit Appearance or Widget settings. Preview changes apply automatically.
4. Copy the embed link. Paste the published link into a /embed block in Notion.

The embed has only widget-specific controls. The settings icon does not show theme, layout, share or new-copy controls; full customization is on the website. Each unique copied configuration has its own ID. The small skcreatesx signature links back to the public widget library.

## Widgets
- time-progress/: elapsed/remaining day, week, month, quarter, year.
- clock/: local or IANA timezone, 12/24 hour, optional seconds and date.
- countdown/: target date/time, event name, start date, units, completion message.
- calendar/: month and week, start weekday, navigation and today highlight.
- focus-timer/: focus/break countdown, optional auto sessions and completion sound.
- progress/: manual goal, target, current value, increment and unit.
- daily-prompt/: daily/manual rotation, categories and custom prompts.

## Settings and privacy
The copied URL contains the widget's chosen layout, appearance and options. Embed-specific settings and progress persist in local storage where permitted, under their widget instance ID. Browser/Notion storage restrictions may prevent persistence. Data is not synchronized across devices. To change appearance after embedding, customize in the website and replace the Notion embed link. Countdown dates/times use local timezone. Timer sounds require browser audio permission and an active page; background/closed-page notifications are not guaranteed. No tracking or external libraries. Do not put private data in shareable URLs.

## Development checks
    node smoke-test.cjs
    node studio-test.cjs
These are Node mock-DOM smoke tests, not real-browser or Notion tests.
