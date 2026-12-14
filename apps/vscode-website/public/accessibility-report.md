# Accessibility report

Generated from the canonical VS Code theme files by `pnpm run report:accessibility`. Do not edit the results table by hand.

The validator checks all 12 shipped variants. The table shows the four base palettes. Bold and italic variants share their colors and are checked separately.

## Lowest text contrast in the editor

| Theme | Focused selection | Unfocused selection | Diffs | Debugger frames |
| --- | ---: | ---: | ---: | ---: |
| santi020k dark | 4.56:1 | 5.00:1 | 4.61:1 | 4.89:1 |
| santi020k light | 4.58:1 | 5.36:1 | 4.61:1 | 4.59:1 |
| santi020k hc dark | 8.52:1 | 7.41:1 | 4.94:1 | 5.24:1 |
| santi020k hc light | 5.37:1 | 5.06:1 | 5.17:1 | 5.06:1 |

Each column shows the lowest ratio across the tested combinations, including search matches, inlay hints and inline debugger values. The diff and debugger columns include unselected text and both selection states. Diff colors are layered in the order VS Code paints them, with the changed line above the selection and changed characters above the line.

Text, including comments and punctuation, must reach 4.5:1. Standard editor selections retain syntax colors. High contrast editors use a dedicated selected foreground. These are palette calculations. Run `pnpm run test:visual` with `VSCODE_EXECUTABLE` set to the desktop executable to check actual diff screenshots.

## Interface contrast

The active selection must reach 2:1 against the canvas where syntax is retained, or 3:1 where the editor or terminal replaces the foreground. These are theme visibility targets. The text inside the selection must still reach 4.5:1.

| Theme | Pair | Measured | Required | Result |
| --- | --- | ---: | ---: | --- |
| santi020k dark | `editor.foreground` / `editor.background` | 14.41:1 | 4.5:1 | Pass |
| santi020k dark | `foreground` / `editor.background` | 14.41:1 | 4.5:1 | Pass |
| santi020k dark | `input.foreground` / `input.background` | 13.71:1 | 4.5:1 | Pass |
| santi020k dark | `button.foreground` / `button.background` | 14.16:1 | 4.5:1 | Pass |
| santi020k dark | `quickInput.foreground` / `quickInput.background` | 13.71:1 | 4.5:1 | Pass |
| santi020k dark | `notifications.foreground` / `notifications.background` | 13.18:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.foreground` / `terminal.background` | 14.41:1 | 4.5:1 | Pass |
| santi020k dark | `statusBar.foreground` / `statusBar.background` | 8.93:1 | 4.5:1 | Pass |
| santi020k dark | `tab.activeForeground` / `tab.activeBackground` | 14.16:1 | 4.5:1 | Pass |
| santi020k dark | `button.secondaryForeground` / `button.secondaryBackground` | 12.58:1 | 4.5:1 | Pass |
| santi020k dark | `editorGhostText.foreground` / `editor.background` | 5.68:1 | 4.5:1 | Pass |
| santi020k dark | `editorGhostText.foreground` / `editor.lineHighlightBackground` | 5.20:1 | 4.5:1 | Pass |
| santi020k dark | `editor.inlineValuesForeground` / `editor.inlineValuesBackground` | 8.71:1 | 4.5:1 | Pass |
| santi020k dark | `editorInlayHint.foreground` / `editorInlayHint.background` | 8.25:1 | 4.5:1 | Pass |
| santi020k dark | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground` | 11.39:1 | 4.5:1 | Pass |
| santi020k dark | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground` | 9.19:1 | 4.5:1 | Pass |
| santi020k dark | `editor.findMatchForeground` / `editor.findMatchBackground` | 8.13:1 | 4.5:1 | Pass |
| santi020k dark | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground` | 11.65:1 | 4.5:1 | Pass |
| santi020k dark | `statusBar.debuggingForeground` / `statusBar.debuggingBackground` | 10.48:1 | 4.5:1 | Pass |
| santi020k dark | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background` | 5.88:1 | 4.5:1 | Pass |
| santi020k dark | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground` | 9.97:1 | 3:1 | Pass |
| santi020k dark | `inlineChatInput.foreground` / `inlineChatInput.background` | 12.58:1 | 4.5:1 | Pass |
| santi020k dark | `input.placeholderForeground` / `input.background` | 6.32:1 | 3:1 | Pass |
| santi020k dark | `dropdown.foreground` / `dropdown.background` | 8.44:1 | 4.5:1 | Pass |
| santi020k dark | `editorWidget.foreground` / `editorWidget.background` | 13.71:1 | 4.5:1 | Pass |
| santi020k dark | `editorSuggestWidget.foreground` / `editorSuggestWidget.background` | 13.71:1 | 4.5:1 | Pass |
| santi020k dark | `list.activeSelectionForeground` / `list.activeSelectionBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground` | 9.04:1 | 4.5:1 | Pass |
| santi020k dark | `list.hoverForeground` / `list.hoverBackground` | 12.58:1 | 4.5:1 | Pass |
| santi020k dark | `sideBar.foreground` / `sideBar.background` | 8.44:1 | 4.5:1 | Pass |
| santi020k dark | `menu.foreground` / `menu.background` | 8.44:1 | 4.5:1 | Pass |
| santi020k dark | `menu.selectionForeground` / `menu.selectionBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `editorLineNumber.foreground` / `editor.background` | 5.68:1 | 3:1 | Pass |
| santi020k dark | `textLink.foreground` / `editor.background` | 6.18:1 | 4.5:1 | Pass |
| santi020k dark | `editorLineNumber.activeForeground` / `editor.background` | 7.76:1 | 4.5:1 | Pass |
| santi020k dark | `editorCodeLens.foreground` / `editor.background` | 5.68:1 | 4.5:1 | Pass |
| santi020k dark | `editorCursor.foreground` / `editor.background` | 7.76:1 | 3:1 | Pass |
| santi020k dark | `editorMultiCursor.secondary.foreground` / `editor.background` | 4.92:1 | 3:1 | Pass |
| santi020k dark | `editor.findMatchBorder` / `editor.background` | 10.61:1 | 3:1 | Pass |
| santi020k dark | `input.foreground` / `selection.background` | 4.51:1 | 4.5:1 | Pass |
| santi020k dark | `selection.background` / `input.background` | 3.04:1 | 3:1 | Pass |
| santi020k dark | `input.border` / `input.background` | 3.60:1 | 3:1 | Pass |
| santi020k dark | `focusBorder` / `input.background` | 7.39:1 | 3:1 | Pass |
| santi020k dark | `inlineChatInput.placeholderForeground` / `inlineChatInput.background` | 5.80:1 | 3:1 | Pass |
| santi020k dark | `button.foreground` / `button.hoverBackground` | 7.63:1 | 4.5:1 | Pass |
| santi020k dark | `button.secondaryForeground` / `button.secondaryHoverBackground` | 11.24:1 | 4.5:1 | Pass |
| santi020k dark | `statusBarItem.warningForeground` / `statusBarItem.warningBackground` | 7.29:1 | 4.5:1 | Pass |
| santi020k dark | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground` | 5.68:1 | 3:1 | Pass |
| santi020k dark | `list.activeSelectionBackground` / `list.hoverBackground` | 1.76:1 | 1.5:1 | Pass |
| santi020k dark | `list.inactiveSelectionBackground` / `list.hoverBackground` | 1.39:1 | 1.15:1 | Pass |
| santi020k dark | `list.focusForeground` / `list.focusBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `list.focusHighlightForeground` / `list.focusBackground` | 5.19:1 | 4.5:1 | Pass |
| santi020k dark | `list.focusOutline` / `sideBar.background` | 7.39:1 | 3:1 | Pass |
| santi020k dark | `quickInputList.focusForeground` / `quickInputList.focusBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground` | 5.19:1 | 4.5:1 | Pass |
| santi020k dark | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` | 5.19:1 | 4.5:1 | Pass |
| santi020k dark | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.selectionBackground` / `terminal.background` | 4.39:1 | 3:1 | Pass |
| santi020k dark | `terminal.selectionForeground` / `terminal.selectionBackground` | 4.59:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground` | 9.97:1 | 4.5:1 | Pass |
| santi020k dark | `terminalCursor.background` / `terminalCursor.foreground` | 4.84:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlack` / `terminal.background` | 4.96:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlack` / `terminal.findMatchBackground` | 4.57:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground` | 4.76:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiRed` / `terminal.background` | 6.42:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiRed` / `terminal.findMatchBackground` | 5.91:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiRed` / `terminal.findMatchHighlightBackground` | 6.17:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiGreen` / `terminal.background` | 8.11:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiGreen` / `terminal.findMatchBackground` | 7.46:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground` | 7.79:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiYellow` / `terminal.background` | 10.61:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiYellow` / `terminal.findMatchBackground` | 9.76:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground` | 10.18:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlue` / `terminal.background` | 5.42:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlue` / `terminal.findMatchBackground` | 4.99:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground` | 5.21:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiMagenta` / `terminal.background` | 6.18:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiMagenta` / `terminal.findMatchBackground` | 5.69:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground` | 5.93:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiCyan` / `terminal.background` | 9.36:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiCyan` / `terminal.findMatchBackground` | 8.61:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground` | 8.98:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiWhite` / `terminal.background` | 8.87:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiWhite` / `terminal.findMatchBackground` | 8.16:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground` | 8.52:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlack` / `terminal.background` | 5.91:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlack` / `terminal.findMatchBackground` | 5.44:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground` | 5.68:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightRed` / `terminal.background` | 7.84:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightRed` / `terminal.findMatchBackground` | 7.21:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground` | 7.53:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightGreen` / `terminal.background` | 10.80:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightGreen` / `terminal.findMatchBackground` | 9.94:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground` | 10.37:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightYellow` / `terminal.background` | 12.66:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightYellow` / `terminal.findMatchBackground` | 11.65:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground` | 12.16:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlue` / `terminal.background` | 7.22:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlue` / `terminal.findMatchBackground` | 6.65:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground` | 6.93:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightMagenta` / `terminal.background` | 7.76:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground` | 7.14:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground` | 7.45:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightCyan` / `terminal.background` | 12.24:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightCyan` / `terminal.findMatchBackground` | 11.26:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground` | 11.75:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightWhite` / `terminal.background` | 14.41:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightWhite` / `terminal.findMatchBackground` | 13.26:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground` | 13.83:1 | 4.5:1 | Pass |
| santi020k dark | `terminal.findMatchBorder` / `terminal.background` | 10.61:1 | 3:1 | Pass |
| santi020k dark | `terminal.findMatchHighlightBorder` / `terminal.background` | 4.28:1 | 3:1 | Pass |
| santi020k dark | `editorIndentGuide.activeBackground1` / `editor.background` | 4.25:1 | 3:1 | Pass |
| santi020k dark | `editorBracketPairGuide.activeBackground1` / `editor.background` | 3.02:1 | 3:1 | Pass |
| santi020k dark | `editorBracketPairGuide.activeBackground2` / `editor.background` | 3.87:1 | 3:1 | Pass |
| santi020k dark | `editorBracketPairGuide.activeBackground3` / `editor.background` | 4.28:1 | 3:1 | Pass |
| santi020k dark | `editorGutter.addedBackground` / `editor.background` | 3.71:1 | 3:1 | Pass |
| santi020k dark | `editorGutter.deletedBackground` / `editor.background` | 4.00:1 | 3:1 | Pass |
| santi020k dark | `editorGutter.modifiedBackground` / `editor.background` | 4.10:1 | 3:1 | Pass |
| santi020k dark | `debugIcon.breakpointForeground` / `editor.background` | 6.42:1 | 3:1 | Pass |
| santi020k dark | `editorBracketMatch.border` / `editor.background` | 7.76:1 | 3:1 | Pass |
| santi020k dark | `editor.selectionBackground` / `editor.background` | 2.02:1 | 2:1 | Pass |
| santi020k dark | `editor.inactiveSelectionBackground` / `editor.background` | 1.55:1 | 1.5:1 | Pass |
| santi020k dark | `editor.selectionBackground` / `editor.selectionHighlightBackground` | 1.68:1 | 1.4:1 | Pass |
| santi020k dark | `editor.selectionBackground` / `editor.inactiveSelectionBackground` | 1.30:1 | 1.2:1 | Pass |
| santi020k dark | `editor.foreground` / `editor.selectionBackground` | 7.13:1 | 4.5:1 | Pass |
| santi020k dark | `editor.foreground` / `editor.inactiveSelectionBackground` | 9.30:1 | 4.5:1 | Pass |
| santi020k dark | `editorWhitespace.foreground` / `editor.background` | 7.07:1 | 3:1 | Pass |
| santi020k dark | `editorWhitespace.foreground` / `editor.selectionBackground` | 3.50:1 | 3:1 | Pass |
| santi020k dark | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground` | 4.56:1 | 3:1 | Pass |
| santi020k dark | `editorError.foreground` / `editor.background` | 7.14:1 | 3:1 | Pass |
| santi020k dark | `editorError.foreground` / `editor.selectionBackground` | 3.53:1 | 3:1 | Pass |
| santi020k dark | `editorError.foreground` / `editor.inactiveSelectionBackground` | 4.61:1 | 3:1 | Pass |
| santi020k dark | `editorWarning.foreground` / `editor.background` | 10.61:1 | 3:1 | Pass |
| santi020k dark | `editorWarning.foreground` / `editor.selectionBackground` | 5.25:1 | 3:1 | Pass |
| santi020k dark | `editorWarning.foreground` / `editor.inactiveSelectionBackground` | 6.85:1 | 3:1 | Pass |
| santi020k dark | `editorInfo.foreground` / `editor.background` | 7.18:1 | 3:1 | Pass |
| santi020k dark | `editorInfo.foreground` / `editor.selectionBackground` | 3.56:1 | 3:1 | Pass |
| santi020k dark | `editorInfo.foreground` / `editor.inactiveSelectionBackground` | 4.64:1 | 3:1 | Pass |
| santi020k dark | `editorHint.foreground` / `editor.background` | 6.47:1 | 3:1 | Pass |
| santi020k dark | `editorHint.foreground` / `editor.selectionBackground` | 3.20:1 | 3:1 | Pass |
| santi020k dark | `editorHint.foreground` / `editor.inactiveSelectionBackground` | 4.18:1 | 3:1 | Pass |
| santi020k light | `editor.foreground` / `editor.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `foreground` / `editor.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `input.foreground` / `input.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `button.foreground` / `button.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `quickInput.foreground` / `quickInput.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `notifications.foreground` / `notifications.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `terminal.foreground` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `statusBar.foreground` / `statusBar.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k light | `tab.activeForeground` / `tab.activeBackground` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `button.secondaryForeground` / `button.secondaryBackground` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `editorGhostText.foreground` / `editor.background` | 5.25:1 | 4.5:1 | Pass |
| santi020k light | `editorGhostText.foreground` / `editor.lineHighlightBackground` | 4.90:1 | 4.5:1 | Pass |
| santi020k light | `editor.inlineValuesForeground` / `editor.inlineValuesBackground` | 6.67:1 | 4.5:1 | Pass |
| santi020k light | `editorInlayHint.foreground` / `editorInlayHint.background` | 8.61:1 | 4.5:1 | Pass |
| santi020k light | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground` | 8.61:1 | 4.5:1 | Pass |
| santi020k light | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground` | 9.11:1 | 4.5:1 | Pass |
| santi020k light | `editor.findMatchForeground` / `editor.findMatchBackground` | 12.23:1 | 4.5:1 | Pass |
| santi020k light | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground` | 15.48:1 | 4.5:1 | Pass |
| santi020k light | `statusBar.debuggingForeground` / `statusBar.debuggingBackground` | 7.24:1 | 4.5:1 | Pass |
| santi020k light | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background` | 7.98:1 | 4.5:1 | Pass |
| santi020k light | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground` | 8.93:1 | 3:1 | Pass |
| santi020k light | `inlineChatInput.foreground` / `inlineChatInput.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k light | `input.placeholderForeground` / `input.background` | 6.10:1 | 3:1 | Pass |
| santi020k light | `dropdown.foreground` / `dropdown.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k light | `editorWidget.foreground` / `editorWidget.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `editorSuggestWidget.foreground` / `editorSuggestWidget.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `list.activeSelectionForeground` / `list.activeSelectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground` | 13.20:1 | 4.5:1 | Pass |
| santi020k light | `list.hoverForeground` / `list.hoverBackground` | 16.16:1 | 4.5:1 | Pass |
| santi020k light | `sideBar.foreground` / `sideBar.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k light | `menu.foreground` / `menu.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k light | `menu.selectionForeground` / `menu.selectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `editorLineNumber.foreground` / `editor.background` | 5.25:1 | 3:1 | Pass |
| santi020k light | `textLink.foreground` / `editor.background` | 8.70:1 | 4.5:1 | Pass |
| santi020k light | `editorLineNumber.activeForeground` / `editor.background` | 8.70:1 | 4.5:1 | Pass |
| santi020k light | `editorCodeLens.foreground` / `editor.background` | 5.25:1 | 4.5:1 | Pass |
| santi020k light | `editorCursor.foreground` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k light | `editorMultiCursor.secondary.foreground` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k light | `editor.findMatchBorder` / `editor.background` | 5.97:1 | 3:1 | Pass |
| santi020k light | `input.foreground` / `selection.background` | 5.44:1 | 4.5:1 | Pass |
| santi020k light | `selection.background` / `input.background` | 3.33:1 | 3:1 | Pass |
| santi020k light | `input.border` / `input.background` | 3.54:1 | 3:1 | Pass |
| santi020k light | `focusBorder` / `input.background` | 8.70:1 | 3:1 | Pass |
| santi020k light | `inlineChatInput.placeholderForeground` / `inlineChatInput.background` | 6.10:1 | 3:1 | Pass |
| santi020k light | `button.foreground` / `button.hoverBackground` | 8.70:1 | 4.5:1 | Pass |
| santi020k light | `button.secondaryForeground` / `button.secondaryHoverBackground` | 15.46:1 | 4.5:1 | Pass |
| santi020k light | `statusBarItem.warningForeground` / `statusBarItem.warningBackground` | 5.97:1 | 4.5:1 | Pass |
| santi020k light | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground` | 5.21:1 | 3:1 | Pass |
| santi020k light | `list.activeSelectionBackground` / `list.hoverBackground` | 1.81:1 | 1.5:1 | Pass |
| santi020k light | `list.inactiveSelectionBackground` / `list.hoverBackground` | 1.22:1 | 1.15:1 | Pass |
| santi020k light | `list.focusForeground` / `list.focusBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `list.focusHighlightForeground` / `list.focusBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k light | `list.focusOutline` / `sideBar.background` | 7.98:1 | 3:1 | Pass |
| santi020k light | `quickInputList.focusForeground` / `quickInputList.focusBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k light | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k light | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `terminal.selectionBackground` / `terminal.background` | 7.98:1 | 3:1 | Pass |
| santi020k light | `terminal.selectionForeground` / `terminal.selectionBackground` | 8.70:1 | 4.5:1 | Pass |
| santi020k light | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground` | 6.31:1 | 4.5:1 | Pass |
| santi020k light | `terminalCursor.background` / `terminalCursor.foreground` | 8.70:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlack` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlack` / `terminal.findMatchBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiRed` / `terminal.background` | 4.99:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiRed` / `terminal.findMatchBackground` | 4.98:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiRed` / `terminal.findMatchHighlightBackground` | 4.98:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiGreen` / `terminal.background` | 5.45:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiGreen` / `terminal.findMatchBackground` | 5.44:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground` | 5.44:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiYellow` / `terminal.background` | 5.48:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiYellow` / `terminal.findMatchBackground` | 5.47:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground` | 5.47:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlue` / `terminal.background` | 5.40:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlue` / `terminal.findMatchBackground` | 5.39:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground` | 5.39:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiMagenta` / `terminal.background` | 7.98:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiMagenta` / `terminal.findMatchBackground` | 7.97:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground` | 7.97:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiCyan` / `terminal.background` | 6.45:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiCyan` / `terminal.findMatchBackground` | 6.44:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground` | 6.44:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiWhite` / `terminal.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiWhite` / `terminal.findMatchBackground` | 13.86:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground` | 13.86:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlack` / `terminal.background` | 4.75:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlack` / `terminal.findMatchBackground` | 4.74:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground` | 4.74:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightRed` / `terminal.background` | 4.65:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightRed` / `terminal.findMatchBackground` | 4.64:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground` | 4.64:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightGreen` / `terminal.background` | 4.59:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightGreen` / `terminal.findMatchBackground` | 4.59:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground` | 4.59:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightYellow` / `terminal.background` | 4.62:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightYellow` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlue` / `terminal.background` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlue` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightMagenta` / `terminal.background` | 6.64:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground` | 6.63:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground` | 6.63:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightCyan` / `terminal.background` | 4.62:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightCyan` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightWhite` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightWhite` / `terminal.findMatchBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k light | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k light | `terminal.findMatchBorder` / `terminal.background` | 5.48:1 | 3:1 | Pass |
| santi020k light | `terminal.findMatchHighlightBorder` / `terminal.background` | 3.27:1 | 3:1 | Pass |
| santi020k light | `editorIndentGuide.activeBackground1` / `editor.background` | 3.54:1 | 3:1 | Pass |
| santi020k light | `editorBracketPairGuide.activeBackground1` / `editor.background` | 3.47:1 | 3:1 | Pass |
| santi020k light | `editorBracketPairGuide.activeBackground2` / `editor.background` | 3.55:1 | 3:1 | Pass |
| santi020k light | `editorBracketPairGuide.activeBackground3` / `editor.background` | 3.55:1 | 3:1 | Pass |
| santi020k light | `editorGutter.addedBackground` / `editor.background` | 4.57:1 | 3:1 | Pass |
| santi020k light | `editorGutter.deletedBackground` / `editor.background` | 4.33:1 | 3:1 | Pass |
| santi020k light | `editorGutter.modifiedBackground` / `editor.background` | 4.99:1 | 3:1 | Pass |
| santi020k light | `debugIcon.breakpointForeground` / `editor.background` | 5.44:1 | 3:1 | Pass |
| santi020k light | `editorBracketMatch.border` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k light | `editor.selectionBackground` / `editor.background` | 2.03:1 | 2:1 | Pass |
| santi020k light | `editor.inactiveSelectionBackground` / `editor.background` | 1.60:1 | 1.5:1 | Pass |
| santi020k light | `editor.selectionBackground` / `editor.selectionHighlightBackground` | 1.66:1 | 1.4:1 | Pass |
| santi020k light | `editor.selectionBackground` / `editor.inactiveSelectionBackground` | 1.27:1 | 1.2:1 | Pass |
| santi020k light | `editor.foreground` / `editor.selectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k light | `editor.foreground` / `editor.inactiveSelectionBackground` | 11.33:1 | 4.5:1 | Pass |
| santi020k light | `editorWhitespace.foreground` / `editor.background` | 6.29:1 | 3:1 | Pass |
| santi020k light | `editorWhitespace.foreground` / `editor.selectionBackground` | 3.10:1 | 3:1 | Pass |
| santi020k light | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground` | 3.94:1 | 3:1 | Pass |
| santi020k light | `editorError.foreground` / `editor.background` | 6.69:1 | 3:1 | Pass |
| santi020k light | `editorError.foreground` / `editor.selectionBackground` | 3.30:1 | 3:1 | Pass |
| santi020k light | `editorError.foreground` / `editor.inactiveSelectionBackground` | 4.19:1 | 3:1 | Pass |
| santi020k light | `editorWarning.foreground` / `editor.background` | 6.46:1 | 3:1 | Pass |
| santi020k light | `editorWarning.foreground` / `editor.selectionBackground` | 3.19:1 | 3:1 | Pass |
| santi020k light | `editorWarning.foreground` / `editor.inactiveSelectionBackground` | 4.05:1 | 3:1 | Pass |
| santi020k light | `editorInfo.foreground` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k light | `editorInfo.foreground` / `editor.selectionBackground` | 4.29:1 | 3:1 | Pass |
| santi020k light | `editorInfo.foreground` / `editor.inactiveSelectionBackground` | 5.45:1 | 3:1 | Pass |
| santi020k light | `editorHint.foreground` / `editor.background` | 6.48:1 | 3:1 | Pass |
| santi020k light | `editorHint.foreground` / `editor.selectionBackground` | 3.20:1 | 3:1 | Pass |
| santi020k light | `editorHint.foreground` / `editor.inactiveSelectionBackground` | 4.06:1 | 3:1 | Pass |
| santi020k hc dark | `editor.foreground` / `editor.background` | 17.05:1 | 4.5:1 | Pass |
| santi020k hc dark | `foreground` / `editor.background` | 17.05:1 | 4.5:1 | Pass |
| santi020k hc dark | `input.foreground` / `input.background` | 15.59:1 | 4.5:1 | Pass |
| santi020k hc dark | `button.foreground` / `button.background` | 6.99:1 | 4.5:1 | Pass |
| santi020k hc dark | `quickInput.foreground` / `quickInput.background` | 16.66:1 | 4.5:1 | Pass |
| santi020k hc dark | `notifications.foreground` / `notifications.background` | 16.66:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.foreground` / `terminal.background` | 17.35:1 | 4.5:1 | Pass |
| santi020k hc dark | `statusBar.foreground` / `statusBar.background` | 10.11:1 | 4.5:1 | Pass |
| santi020k hc dark | `tab.activeForeground` / `tab.activeBackground` | 17.05:1 | 4.5:1 | Pass |
| santi020k hc dark | `button.secondaryForeground` / `button.secondaryBackground` | 11.74:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorGhostText.foreground` / `editor.background` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorGhostText.foreground` / `editor.lineHighlightBackground` | 7.28:1 | 4.5:1 | Pass |
| santi020k hc dark | `editor.inlineValuesForeground` / `editor.inlineValuesBackground` | 11.29:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorInlayHint.foreground` / `editorInlayHint.background` | 8.92:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground` | 8.92:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground` | 8.62:1 | 4.5:1 | Pass |
| santi020k hc dark | `editor.findMatchForeground` / `editor.findMatchBackground` | 9.99:1 | 4.5:1 | Pass |
| santi020k hc dark | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground` | 13.40:1 | 4.5:1 | Pass |
| santi020k hc dark | `statusBar.debuggingForeground` / `statusBar.debuggingBackground` | 9.30:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background` | 7.59:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground` | 7.76:1 | 3:1 | Pass |
| santi020k hc dark | `inlineChatInput.foreground` / `inlineChatInput.background` | 15.59:1 | 4.5:1 | Pass |
| santi020k hc dark | `input.placeholderForeground` / `input.background` | 9.08:1 | 3:1 | Pass |
| santi020k hc dark | `dropdown.foreground` / `dropdown.background` | 13.28:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorWidget.foreground` / `editorWidget.background` | 16.66:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorSuggestWidget.foreground` / `editorSuggestWidget.background` | 16.66:1 | 4.5:1 | Pass |
| santi020k hc dark | `list.activeSelectionForeground` / `list.activeSelectionBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground` | 7.74:1 | 4.5:1 | Pass |
| santi020k hc dark | `list.hoverForeground` / `list.hoverBackground` | 15.59:1 | 4.5:1 | Pass |
| santi020k hc dark | `sideBar.foreground` / `sideBar.background` | 13.28:1 | 4.5:1 | Pass |
| santi020k hc dark | `menu.foreground` / `menu.background` | 13.28:1 | 4.5:1 | Pass |
| santi020k hc dark | `menu.selectionForeground` / `menu.selectionBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorLineNumber.foreground` / `editor.background` | 8.87:1 | 3:1 | Pass |
| santi020k hc dark | `textLink.foreground` / `editor.background` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorLineNumber.activeForeground` / `editor.background` | 9.65:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorCodeLens.foreground` / `editor.background` | 8.87:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorCursor.foreground` / `editor.background` | 9.65:1 | 3:1 | Pass |
| santi020k hc dark | `editorMultiCursor.secondary.foreground` / `editor.background` | 6.10:1 | 3:1 | Pass |
| santi020k hc dark | `editor.findMatchBorder` / `editor.background` | 12.43:1 | 3:1 | Pass |
| santi020k hc dark | `input.foreground` / `selection.background` | 4.85:1 | 4.5:1 | Pass |
| santi020k hc dark | `selection.background` / `input.background` | 3.21:1 | 3:1 | Pass |
| santi020k hc dark | `input.border` / `input.background` | 8.12:1 | 3:1 | Pass |
| santi020k hc dark | `focusBorder` / `input.background` | 8.82:1 | 3:1 | Pass |
| santi020k hc dark | `inlineChatInput.placeholderForeground` / `inlineChatInput.background` | 9.08:1 | 3:1 | Pass |
| santi020k hc dark | `button.foreground` / `button.hoverBackground` | 5.26:1 | 4.5:1 | Pass |
| santi020k hc dark | `button.secondaryForeground` / `button.secondaryHoverBackground` | 11.12:1 | 4.5:1 | Pass |
| santi020k hc dark | `statusBarItem.warningForeground` / `statusBarItem.warningBackground` | 13.51:1 | 4.5:1 | Pass |
| santi020k hc dark | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground` | 9.03:1 | 3:1 | Pass |
| santi020k hc dark | `list.activeSelectionBackground` / `list.hoverBackground` | 7.10:1 | 1.5:1 | Pass |
| santi020k hc dark | `list.inactiveSelectionBackground` / `list.hoverBackground` | 2.01:1 | 1.15:1 | Pass |
| santi020k hc dark | `list.focusForeground` / `list.focusBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `list.focusHighlightForeground` / `list.focusBackground` | 5.50:1 | 4.5:1 | Pass |
| santi020k hc dark | `list.focusOutline` / `sideBar.background` | 19.68:1 | 3:1 | Pass |
| santi020k hc dark | `quickInputList.focusForeground` / `quickInputList.focusBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground` | 5.50:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` | 5.50:1 | 4.5:1 | Pass |
| santi020k hc dark | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.selectionBackground` / `terminal.background` | 7.90:1 | 3:1 | Pass |
| santi020k hc dark | `terminal.selectionForeground` / `terminal.selectionBackground` | 7.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground` | 5.51:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminalCursor.background` / `terminalCursor.foreground` | 6.10:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlack` / `terminal.background` | 6.76:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlack` / `terminal.findMatchBackground` | 5.37:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground` | 6.09:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiRed` / `terminal.background` | 7.62:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiRed` / `terminal.findMatchBackground` | 6.05:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiRed` / `terminal.findMatchHighlightBackground` | 6.86:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiGreen` / `terminal.background` | 12.31:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiGreen` / `terminal.findMatchBackground` | 9.77:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground` | 11.10:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiYellow` / `terminal.background` | 12.65:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiYellow` / `terminal.findMatchBackground` | 10.04:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground` | 11.40:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlue` / `terminal.background` | 6.41:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlue` / `terminal.findMatchBackground` | 5.09:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground` | 5.77:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiMagenta` / `terminal.background` | 7.90:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiMagenta` / `terminal.findMatchBackground` | 6.27:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground` | 7.12:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiCyan` / `terminal.background` | 10.58:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiCyan` / `terminal.findMatchBackground` | 8.40:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground` | 9.53:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiWhite` / `terminal.background` | 13.83:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiWhite` / `terminal.findMatchBackground` | 10.98:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground` | 12.46:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlack` / `terminal.background` | 9.03:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlack` / `terminal.findMatchBackground` | 7.17:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground` | 8.14:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightRed` / `terminal.background` | 9.42:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightRed` / `terminal.findMatchBackground` | 7.47:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground` | 8.48:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightGreen` / `terminal.background` | 12.78:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightGreen` / `terminal.findMatchBackground` | 10.14:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground` | 11.51:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightYellow` / `terminal.background` | 15.77:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightYellow` / `terminal.findMatchBackground` | 12.51:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground` | 14.20:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlue` / `terminal.background` | 8.83:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlue` / `terminal.findMatchBackground` | 7.01:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground` | 7.96:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightMagenta` / `terminal.background` | 9.82:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground` | 7.79:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground` | 8.85:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightCyan` / `terminal.background` | 12.69:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightCyan` / `terminal.findMatchBackground` | 10.07:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground` | 11.43:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightWhite` / `terminal.background` | 17.35:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightWhite` / `terminal.findMatchBackground` | 13.78:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground` | 15.64:1 | 4.5:1 | Pass |
| santi020k hc dark | `terminal.findMatchBorder` / `terminal.background` | 12.65:1 | 3:1 | Pass |
| santi020k hc dark | `terminal.findMatchHighlightBorder` / `terminal.background` | 6.74:1 | 3:1 | Pass |
| santi020k hc dark | `editorIndentGuide.activeBackground1` / `editor.background` | 6.64:1 | 3:1 | Pass |
| santi020k hc dark | `editorBracketPairGuide.activeBackground1` / `editor.background` | 4.29:1 | 3:1 | Pass |
| santi020k hc dark | `editorBracketPairGuide.activeBackground2` / `editor.background` | 5.01:1 | 3:1 | Pass |
| santi020k hc dark | `editorBracketPairGuide.activeBackground3` / `editor.background` | 5.86:1 | 3:1 | Pass |
| santi020k hc dark | `editorGutter.addedBackground` / `editor.background` | 6.02:1 | 3:1 | Pass |
| santi020k hc dark | `editorGutter.deletedBackground` / `editor.background` | 5.21:1 | 3:1 | Pass |
| santi020k hc dark | `editorGutter.modifiedBackground` / `editor.background` | 4.96:1 | 3:1 | Pass |
| santi020k hc dark | `debugIcon.breakpointForeground` / `editor.background` | 7.49:1 | 3:1 | Pass |
| santi020k hc dark | `editorBracketMatch.border` / `editor.background` | 9.65:1 | 3:1 | Pass |
| santi020k hc dark | `editor.selectionBackground` / `editor.background` | 12.00:1 | 3:1 | Pass |
| santi020k hc dark | `editor.inactiveSelectionBackground` / `editor.background` | 9.77:1 | 1.5:1 | Pass |
| santi020k hc dark | `editor.selectionBackground` / `editor.selectionHighlightBackground` | 9.71:1 | 1.4:1 | Pass |
| santi020k hc dark | `editor.selectionBackground` / `editor.inactiveSelectionBackground` | 1.23:1 | 1.2:1 | Pass |
| santi020k hc dark | `editor.selectionForeground` / `editor.selectionBackground` | 12.00:1 | 4.5:1 | Pass |
| santi020k hc dark | `editor.selectionForeground` / `editor.inactiveSelectionBackground` | 9.77:1 | 4.5:1 | Pass |
| santi020k hc dark | `editorWhitespace.foreground` / `editor.background` | 3.06:1 | 3:1 | Pass |
| santi020k hc dark | `editorWhitespace.foreground` / `editor.selectionBackground` | 3.92:1 | 3:1 | Pass |
| santi020k hc dark | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground` | 3.19:1 | 3:1 | Pass |
| santi020k hc dark | `editorError.foreground` / `editor.background` | 3.10:1 | 3:1 | Pass |
| santi020k hc dark | `editorError.foreground` / `editor.selectionBackground` | 3.87:1 | 3:1 | Pass |
| santi020k hc dark | `editorError.foreground` / `editor.inactiveSelectionBackground` | 3.15:1 | 3:1 | Pass |
| santi020k hc dark | `editorWarning.foreground` / `editor.background` | 3.12:1 | 3:1 | Pass |
| santi020k hc dark | `editorWarning.foreground` / `editor.selectionBackground` | 3.85:1 | 3:1 | Pass |
| santi020k hc dark | `editorWarning.foreground` / `editor.inactiveSelectionBackground` | 3.13:1 | 3:1 | Pass |
| santi020k hc dark | `editorInfo.foreground` / `editor.background` | 3.07:1 | 3:1 | Pass |
| santi020k hc dark | `editorInfo.foreground` / `editor.selectionBackground` | 3.91:1 | 3:1 | Pass |
| santi020k hc dark | `editorInfo.foreground` / `editor.inactiveSelectionBackground` | 3.18:1 | 3:1 | Pass |
| santi020k hc dark | `editorHint.foreground` / `editor.background` | 3.06:1 | 3:1 | Pass |
| santi020k hc dark | `editorHint.foreground` / `editor.selectionBackground` | 3.92:1 | 3:1 | Pass |
| santi020k hc dark | `editorHint.foreground` / `editor.inactiveSelectionBackground` | 3.19:1 | 3:1 | Pass |
| santi020k hc light | `editor.foreground` / `editor.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `foreground` / `editor.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `input.foreground` / `input.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `button.foreground` / `button.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `quickInput.foreground` / `quickInput.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `notifications.foreground` / `notifications.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.foreground` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `statusBar.foreground` / `statusBar.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k hc light | `tab.activeForeground` / `tab.activeBackground` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `button.secondaryForeground` / `button.secondaryBackground` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `editorGhostText.foreground` / `editor.background` | 5.25:1 | 4.5:1 | Pass |
| santi020k hc light | `editorGhostText.foreground` / `editor.lineHighlightBackground` | 4.90:1 | 4.5:1 | Pass |
| santi020k hc light | `editor.inlineValuesForeground` / `editor.inlineValuesBackground` | 6.50:1 | 4.5:1 | Pass |
| santi020k hc light | `editorInlayHint.foreground` / `editorInlayHint.background` | 8.10:1 | 4.5:1 | Pass |
| santi020k hc light | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground` | 8.10:1 | 4.5:1 | Pass |
| santi020k hc light | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground` | 8.42:1 | 4.5:1 | Pass |
| santi020k hc light | `editor.findMatchForeground` / `editor.findMatchBackground` | 12.23:1 | 4.5:1 | Pass |
| santi020k hc light | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground` | 15.48:1 | 4.5:1 | Pass |
| santi020k hc light | `statusBar.debuggingForeground` / `statusBar.debuggingBackground` | 7.24:1 | 4.5:1 | Pass |
| santi020k hc light | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background` | 7.98:1 | 4.5:1 | Pass |
| santi020k hc light | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground` | 8.93:1 | 3:1 | Pass |
| santi020k hc light | `inlineChatInput.foreground` / `inlineChatInput.background` | 18.10:1 | 4.5:1 | Pass |
| santi020k hc light | `input.placeholderForeground` / `input.background` | 6.10:1 | 3:1 | Pass |
| santi020k hc light | `dropdown.foreground` / `dropdown.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k hc light | `editorWidget.foreground` / `editorWidget.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `editorSuggestWidget.foreground` / `editorSuggestWidget.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `list.activeSelectionForeground` / `list.activeSelectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground` | 13.20:1 | 4.5:1 | Pass |
| santi020k hc light | `list.hoverForeground` / `list.hoverBackground` | 16.16:1 | 4.5:1 | Pass |
| santi020k hc light | `sideBar.foreground` / `sideBar.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k hc light | `menu.foreground` / `menu.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k hc light | `menu.selectionForeground` / `menu.selectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `editorLineNumber.foreground` / `editor.background` | 9.15:1 | 3:1 | Pass |
| santi020k hc light | `textLink.foreground` / `editor.background` | 8.70:1 | 4.5:1 | Pass |
| santi020k hc light | `editorLineNumber.activeForeground` / `editor.background` | 11.75:1 | 4.5:1 | Pass |
| santi020k hc light | `editorCodeLens.foreground` / `editor.background` | 5.25:1 | 4.5:1 | Pass |
| santi020k hc light | `editorCursor.foreground` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k hc light | `editorMultiCursor.secondary.foreground` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k hc light | `editor.findMatchBorder` / `editor.background` | 5.97:1 | 3:1 | Pass |
| santi020k hc light | `input.foreground` / `selection.background` | 5.44:1 | 4.5:1 | Pass |
| santi020k hc light | `selection.background` / `input.background` | 3.33:1 | 3:1 | Pass |
| santi020k hc light | `input.border` / `input.background` | 9.15:1 | 3:1 | Pass |
| santi020k hc light | `focusBorder` / `input.background` | 8.70:1 | 3:1 | Pass |
| santi020k hc light | `inlineChatInput.placeholderForeground` / `inlineChatInput.background` | 6.10:1 | 3:1 | Pass |
| santi020k hc light | `button.foreground` / `button.hoverBackground` | 8.70:1 | 4.5:1 | Pass |
| santi020k hc light | `button.secondaryForeground` / `button.secondaryHoverBackground` | 15.46:1 | 4.5:1 | Pass |
| santi020k hc light | `statusBarItem.warningForeground` / `statusBarItem.warningBackground` | 5.97:1 | 4.5:1 | Pass |
| santi020k hc light | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground` | 5.21:1 | 3:1 | Pass |
| santi020k hc light | `list.activeSelectionBackground` / `list.hoverBackground` | 1.81:1 | 1.5:1 | Pass |
| santi020k hc light | `list.inactiveSelectionBackground` / `list.hoverBackground` | 1.22:1 | 1.15:1 | Pass |
| santi020k hc light | `list.focusForeground` / `list.focusBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `list.focusHighlightForeground` / `list.focusBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k hc light | `list.focusOutline` / `sideBar.background` | 16.60:1 | 3:1 | Pass |
| santi020k hc light | `quickInputList.focusForeground` / `quickInputList.focusBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k hc light | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` | 5.79:1 | 4.5:1 | Pass |
| santi020k hc light | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground` | 8.93:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.selectionBackground` / `terminal.background` | 10.77:1 | 3:1 | Pass |
| santi020k hc light | `terminal.selectionForeground` / `terminal.selectionBackground` | 11.75:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground` | 8.70:1 | 4.5:1 | Pass |
| santi020k hc light | `terminalCursor.background` / `terminalCursor.foreground` | 8.70:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlack` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlack` / `terminal.findMatchBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiRed` / `terminal.background` | 4.99:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiRed` / `terminal.findMatchBackground` | 4.98:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiRed` / `terminal.findMatchHighlightBackground` | 4.98:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiGreen` / `terminal.background` | 5.45:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiGreen` / `terminal.findMatchBackground` | 5.44:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground` | 5.44:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiYellow` / `terminal.background` | 5.48:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiYellow` / `terminal.findMatchBackground` | 5.47:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground` | 5.47:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlue` / `terminal.background` | 5.40:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlue` / `terminal.findMatchBackground` | 5.39:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground` | 5.39:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.background` | 7.98:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.findMatchBackground` | 7.97:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground` | 7.97:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiCyan` / `terminal.background` | 6.45:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiCyan` / `terminal.findMatchBackground` | 6.44:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground` | 6.44:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiWhite` / `terminal.background` | 13.88:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiWhite` / `terminal.findMatchBackground` | 13.86:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground` | 13.86:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.background` | 4.75:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.findMatchBackground` | 4.74:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground` | 4.74:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.background` | 4.65:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.findMatchBackground` | 4.64:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground` | 4.64:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.background` | 4.59:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.findMatchBackground` | 4.59:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground` | 4.59:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.background` | 4.62:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.background` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.background` | 6.64:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground` | 6.63:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground` | 6.63:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.background` | 4.62:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.findMatchBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground` | 4.61:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.background` | 16.60:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.findMatchBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground` | 16.57:1 | 4.5:1 | Pass |
| santi020k hc light | `terminal.findMatchBorder` / `terminal.background` | 5.48:1 | 3:1 | Pass |
| santi020k hc light | `terminal.findMatchHighlightBorder` / `terminal.background` | 3.27:1 | 3:1 | Pass |
| santi020k hc light | `editorIndentGuide.activeBackground1` / `editor.background` | 9.15:1 | 3:1 | Pass |
| santi020k hc light | `editorBracketPairGuide.activeBackground1` / `editor.background` | 3.47:1 | 3:1 | Pass |
| santi020k hc light | `editorBracketPairGuide.activeBackground2` / `editor.background` | 3.55:1 | 3:1 | Pass |
| santi020k hc light | `editorBracketPairGuide.activeBackground3` / `editor.background` | 3.55:1 | 3:1 | Pass |
| santi020k hc light | `editorGutter.addedBackground` / `editor.background` | 4.57:1 | 3:1 | Pass |
| santi020k hc light | `editorGutter.deletedBackground` / `editor.background` | 4.33:1 | 3:1 | Pass |
| santi020k hc light | `editorGutter.modifiedBackground` / `editor.background` | 4.99:1 | 3:1 | Pass |
| santi020k hc light | `debugIcon.breakpointForeground` / `editor.background` | 5.44:1 | 3:1 | Pass |
| santi020k hc light | `editorBracketMatch.border` / `editor.background` | 8.70:1 | 3:1 | Pass |
| santi020k hc light | `editor.selectionBackground` / `editor.background` | 11.75:1 | 3:1 | Pass |
| santi020k hc light | `editor.inactiveSelectionBackground` / `editor.background` | 9.61:1 | 1.5:1 | Pass |
| santi020k hc light | `editor.selectionBackground` / `editor.selectionHighlightBackground` | 9.60:1 | 1.4:1 | Pass |
| santi020k hc light | `editor.selectionBackground` / `editor.inactiveSelectionBackground` | 1.22:1 | 1.2:1 | Pass |
| santi020k hc light | `editor.selectionForeground` / `editor.selectionBackground` | 11.75:1 | 4.5:1 | Pass |
| santi020k hc light | `editor.selectionForeground` / `editor.inactiveSelectionBackground` | 9.61:1 | 4.5:1 | Pass |
| santi020k hc light | `editorWhitespace.foreground` / `editor.background` | 3.07:1 | 3:1 | Pass |
| santi020k hc light | `editorWhitespace.foreground` / `editor.selectionBackground` | 3.82:1 | 3:1 | Pass |
| santi020k hc light | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground` | 3.13:1 | 3:1 | Pass |
| santi020k hc light | `editorError.foreground` / `editor.background` | 3.10:1 | 3:1 | Pass |
| santi020k hc light | `editorError.foreground` / `editor.selectionBackground` | 3.79:1 | 3:1 | Pass |
| santi020k hc light | `editorError.foreground` / `editor.inactiveSelectionBackground` | 3.10:1 | 3:1 | Pass |
| santi020k hc light | `editorWarning.foreground` / `editor.background` | 3.03:1 | 3:1 | Pass |
| santi020k hc light | `editorWarning.foreground` / `editor.selectionBackground` | 3.87:1 | 3:1 | Pass |
| santi020k hc light | `editorWarning.foreground` / `editor.inactiveSelectionBackground` | 3.17:1 | 3:1 | Pass |
| santi020k hc light | `editorInfo.foreground` / `editor.background` | 3.12:1 | 3:1 | Pass |
| santi020k hc light | `editorInfo.foreground` / `editor.selectionBackground` | 3.76:1 | 3:1 | Pass |
| santi020k hc light | `editorInfo.foreground` / `editor.inactiveSelectionBackground` | 3.08:1 | 3:1 | Pass |
| santi020k hc light | `editorHint.foreground` / `editor.background` | 3.07:1 | 3:1 | Pass |
| santi020k hc light | `editorHint.foreground` / `editor.selectionBackground` | 3.82:1 | 3:1 | Pass |
| santi020k hc light | `editorHint.foreground` / `editor.inactiveSelectionBackground` | 3.13:1 | 3:1 | Pass |

## Website requirements

- Visible keyboard focus uses a two-pixel violet outline with offset.
- Light and dark modes are exposed through `color-scheme` and preserve readable foreground/background roles.
- Motion is disabled or reduced under `prefers-reduced-motion: reduce`.
- Theme controls have accessible labels and support keyboard navigation.

Source: [theme validator](../packages/santi020k-theme/scripts/validate-themes.mjs).
