# Accessibility report

Generated from the canonical VS Code theme files by `pnpm run report:accessibility`. Do not edit the results table by hand.

The validator checks all 12 shipped variants. The table shows the four base palettes. Bold and italic variants share their colors and are checked separately.

## Lowest text contrast in the editor

| Theme              | Focused selection | Unfocused selection |  Diffs | Debugger frames |
| ------------------ | ----------------: | ------------------: | -----: | --------------: |
| santi020k dark     |            4.57:1 |              5.87:1 | 4.78:1 |          5.20:1 |
| santi020k light    |            4.51:1 |              5.48:1 | 4.56:1 |          4.57:1 |
| santi020k hc dark  |            8.52:1 |              7.41:1 | 4.94:1 |          5.24:1 |
| santi020k hc light |            5.32:1 |              4.91:1 | 5.12:1 |          4.91:1 |

Each column shows the lowest ratio across the tested combinations, including search matches, inlay hints and inline debugger values. The diff and debugger columns include unselected text and both selection states. Diff colors are layered in the order VS Code paints them, with the changed line above the selection and changed characters above the line.

Text, including comments and punctuation, must reach 4.5:1. Standard editor selections retain syntax colors. High contrast editors use a dedicated selected foreground. These are palette calculations. Run `pnpm run test:visual` with `VSCODE_EXECUTABLE` set to the desktop executable to check actual diff screenshots.

## Interface contrast

The active selection must reach 2:1 against the canvas where syntax is retained, or 3:1 where the editor or terminal replaces the foreground. These are theme visibility targets. The text inside the selection must still reach 4.5:1.

| Theme              | Pair                                                                                      | Measured | Required | Result |
| ------------------ | ----------------------------------------------------------------------------------------- | -------: | -------: | ------ |
| santi020k dark     | `editor.foreground` / `editor.background`                                                 |  11.01:1 |    4.5:1 | Pass   |
| santi020k dark     | `foreground` / `editor.background`                                                        |  11.01:1 |    4.5:1 | Pass   |
| santi020k dark     | `input.foreground` / `input.background`                                                   |  14.09:1 |    4.5:1 | Pass   |
| santi020k dark     | `button.foreground` / `button.background`                                                 |  11.01:1 |    4.5:1 | Pass   |
| santi020k dark     | `quickInput.foreground` / `quickInput.background`                                         |   9.28:1 |    4.5:1 | Pass   |
| santi020k dark     | `notifications.foreground` / `notifications.background`                                   |   9.28:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.foreground` / `terminal.background`                                             |  11.01:1 |    4.5:1 | Pass   |
| santi020k dark     | `statusBar.foreground` / `statusBar.background`                                           |   8.02:1 |    4.5:1 | Pass   |
| santi020k dark     | `tab.activeForeground` / `tab.activeBackground`                                           |   8.12:1 |    4.5:1 | Pass   |
| santi020k dark     | `tab.activeBorder` / `tab.activeBackground`                                               |   4.36:1 |      3:1 | Pass   |
| santi020k dark     | `tab.inactiveForeground` / `tab.inactiveBackground`                                       |   6.17:1 |    4.5:1 | Pass   |
| santi020k dark     | `tab.hoverForeground` / `tab.hoverBackground`                                             |   9.28:1 |    4.5:1 | Pass   |
| santi020k dark     | `tab.unfocusedActiveForeground` / `tab.unfocusedActiveBackground`                         |   6.90:1 |    4.5:1 | Pass   |
| santi020k dark     | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground`                     |   5.34:1 |    4.5:1 | Pass   |
| santi020k dark     | `titleBar.activeForeground` / `titleBar.activeBackground`                                 |  10.51:1 |    4.5:1 | Pass   |
| santi020k dark     | `titleBar.inactiveForeground` / `titleBar.inactiveBackground`                             |   7.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `activityBar.activeBorder` / `activityBar.background`                                     |   5.65:1 |      3:1 | Pass   |
| santi020k dark     | `activityBar.inactiveForeground` / `activityBar.background`                               |   6.17:1 |      3:1 | Pass   |
| santi020k dark     | `button.secondaryForeground` / `button.secondaryBackground`                               |   8.35:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorGhostText.foreground` / `editor.background`                                        |   5.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorGhostText.foreground` / `editor.lineHighlightBackground`                           |   5.34:1 |    4.5:1 | Pass   |
| santi020k dark     | `editor.inlineValuesForeground` / `editor.inlineValuesBackground`                         |   8.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorInlayHint.foreground` / `editorInlayHint.background`                               |   8.68:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground`             |   9.27:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground`                       |   9.31:1 |    4.5:1 | Pass   |
| santi020k dark     | `editor.findMatchForeground` / `editor.findMatchBackground`                               |   9.48:1 |    4.5:1 | Pass   |
| santi020k dark     | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground`             |  11.95:1 |    4.5:1 | Pass   |
| santi020k dark     | `statusBar.debuggingForeground` / `statusBar.debuggingBackground`                         |   8.14:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background`              |   6.89:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground`   |   7.22:1 |      3:1 | Pass   |
| santi020k dark     | `inlineChatInput.foreground` / `inlineChatInput.background`                               |  14.09:1 |    4.5:1 | Pass   |
| santi020k dark     | `input.placeholderForeground` / `input.background`                                        |   6.47:1 |      3:1 | Pass   |
| santi020k dark     | `dropdown.foreground` / `dropdown.background`                                             |   7.08:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorWidget.foreground` / `editorWidget.background`                                     |   9.96:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorSuggestWidget.foreground` / `editorSuggestWidget.background`                       |   9.96:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.activeSelectionForeground` / `list.activeSelectionBackground`                       |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground`                   |   6.80:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.hoverForeground` / `list.hoverBackground`                                           |   8.81:1 |    4.5:1 | Pass   |
| santi020k dark     | `sideBar.foreground` / `sideBar.background`                                               |   7.60:1 |    4.5:1 | Pass   |
| santi020k dark     | `menu.foreground` / `menu.background`                                                     |   7.08:1 |    4.5:1 | Pass   |
| santi020k dark     | `menu.selectionForeground` / `menu.selectionBackground`                                   |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorLineNumber.foreground` / `editor.background`                                       |   5.20:1 |      3:1 | Pass   |
| santi020k dark     | `textLink.foreground` / `editor.background`                                               |   7.62:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorLineNumber.activeForeground` / `editor.background`                                 |   8.44:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorCodeLens.foreground` / `editor.background`                                         |   5.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorCursor.foreground` / `editor.background`                                           |   8.44:1 |      3:1 | Pass   |
| santi020k dark     | `editorMultiCursor.secondary.foreground` / `editor.background`                            |   5.92:1 |      3:1 | Pass   |
| santi020k dark     | `editor.findMatchBorder` / `editor.background`                                            |   8.84:1 |      3:1 | Pass   |
| santi020k dark     | `input.foreground` / `selection.background`                                               |   4.58:1 |    4.5:1 | Pass   |
| santi020k dark     | `selection.background` / `input.background`                                               |   3.08:1 |      3:1 | Pass   |
| santi020k dark     | `input.border` / `input.background`                                                       |   4.00:1 |      3:1 | Pass   |
| santi020k dark     | `focusBorder` / `input.background`                                                        |   8.44:1 |      3:1 | Pass   |
| santi020k dark     | `inlineChatInput.placeholderForeground` / `inlineChatInput.background`                    |   6.47:1 |      3:1 | Pass   |
| santi020k dark     | `button.foreground` / `button.hoverBackground`                                            |   8.44:1 |    4.5:1 | Pass   |
| santi020k dark     | `button.secondaryForeground` / `button.secondaryHoverBackground`                          |   7.12:1 |    4.5:1 | Pass   |
| santi020k dark     | `extensionButton.prominentForeground` / `extensionButton.prominentBackground`             |   6.73:1 |    4.5:1 | Pass   |
| santi020k dark     | `extensionButton.prominentForeground` / `extensionButton.prominentHoverBackground`        |   4.83:1 |    4.5:1 | Pass   |
| santi020k dark     | `statusBarItem.warningForeground` / `statusBarItem.warningBackground`                     |   7.29:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.activeSelectionBackground` / `list.hoverBackground`                                 |   1.61:1 |    1.5:1 | Pass   |
| santi020k dark     | `list.inactiveSelectionBackground` / `list.hoverBackground`                               |   1.30:1 |   1.15:1 | Pass   |
| santi020k dark     | `list.focusForeground` / `list.focusBackground`                                           |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.focusHighlightForeground` / `list.focusBackground`                                  |   4.72:1 |    4.5:1 | Pass   |
| santi020k dark     | `list.focusOutline` / `sideBar.background`                                                |   7.64:1 |      3:1 | Pass   |
| santi020k dark     | `quickInputList.focusForeground` / `quickInputList.focusBackground`                       |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground`              |   4.72:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground`       |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` |   4.72:1 |    4.5:1 | Pass   |
| santi020k dark     | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground`               |   7.22:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.selectionBackground` / `terminal.background`                                    |   4.01:1 |      3:1 | Pass   |
| santi020k dark     | `terminal.selectionForeground` / `terminal.selectionBackground`                           |   4.59:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground`                   |   7.80:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminalCursor.background` / `terminalCursor.foreground`                                 |   8.44:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlack` / `terminal.background`                                              |   5.41:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlack` / `terminal.findMatchBackground`                                     |   4.71:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground`                            |   4.99:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiRed` / `terminal.background`                                                |   7.04:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiRed` / `terminal.findMatchBackground`                                       |   6.13:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiRed` / `terminal.findMatchHighlightBackground`                              |   6.49:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiGreen` / `terminal.background`                                              |   8.09:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiGreen` / `terminal.findMatchBackground`                                     |   7.05:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground`                            |   7.47:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiYellow` / `terminal.background`                                             |   8.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiYellow` / `terminal.findMatchBackground`                                    |   7.63:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground`                           |   8.09:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlue` / `terminal.background`                                               |   7.45:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlue` / `terminal.findMatchBackground`                                      |   6.49:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground`                             |   6.87:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiMagenta` / `terminal.background`                                            |   7.62:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiMagenta` / `terminal.findMatchBackground`                                   |   6.63:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground`                          |   7.03:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiCyan` / `terminal.background`                                               |   8.18:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiCyan` / `terminal.findMatchBackground`                                      |   7.12:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground`                             |   7.55:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiWhite` / `terminal.background`                                              |   8.98:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiWhite` / `terminal.findMatchBackground`                                     |   7.82:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground`                            |   8.29:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlack` / `terminal.background`                                        |   6.63:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlack` / `terminal.findMatchBackground`                               |   5.77:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground`                      |   6.12:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightRed` / `terminal.background`                                          |   8.93:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightRed` / `terminal.findMatchBackground`                                 |   7.78:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground`                        |   8.24:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightGreen` / `terminal.background`                                        |  10.00:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightGreen` / `terminal.findMatchBackground`                               |   8.70:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground`                      |   9.23:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightYellow` / `terminal.background`                                       |  10.75:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightYellow` / `terminal.findMatchBackground`                              |   9.36:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground`                     |   9.92:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlue` / `terminal.background`                                         |   9.78:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlue` / `terminal.findMatchBackground`                                |   8.52:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground`                       |   9.03:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightMagenta` / `terminal.background`                                      |   9.48:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground`                             |   8.26:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground`                    |   8.75:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightCyan` / `terminal.background`                                         |  10.33:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightCyan` / `terminal.findMatchBackground`                                |   8.99:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground`                       |   9.53:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightWhite` / `terminal.background`                                        |  13.18:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightWhite` / `terminal.findMatchBackground`                               |  11.47:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground`                      |  12.16:1 |    4.5:1 | Pass   |
| santi020k dark     | `terminal.findMatchBorder` / `terminal.background`                                        |   8.84:1 |      3:1 | Pass   |
| santi020k dark     | `terminal.findMatchHighlightBorder` / `terminal.background`                               |   4.57:1 |      3:1 | Pass   |
| santi020k dark     | `editorIndentGuide.activeBackground1` / `editor.background`                               |   3.89:1 |      3:1 | Pass   |
| santi020k dark     | `editorBracketPairGuide.activeBackground1` / `editor.background`                          |   4.65:1 |      3:1 | Pass   |
| santi020k dark     | `editorBracketPairGuide.activeBackground2` / `editor.background`                          |   4.75:1 |      3:1 | Pass   |
| santi020k dark     | `editorBracketPairGuide.activeBackground3` / `editor.background`                          |   5.01:1 |      3:1 | Pass   |
| santi020k dark     | `editorGutter.addedBackground` / `editor.background`                                      |   3.65:1 |      3:1 | Pass   |
| santi020k dark     | `editorGutter.deletedBackground` / `editor.background`                                    |   3.81:1 |      3:1 | Pass   |
| santi020k dark     | `editorGutter.modifiedBackground` / `editor.background`                                   |   5.27:1 |      3:1 | Pass   |
| santi020k dark     | `debugIcon.breakpointForeground` / `editor.background`                                    |   5.87:1 |      3:1 | Pass   |
| santi020k dark     | `editorBracketMatch.border` / `editor.background`                                         |   8.44:1 |      3:1 | Pass   |
| santi020k dark     | `editor.selectionBackground` / `editor.background`                                        |   2.01:1 |      2:1 | Pass   |
| santi020k dark     | `editor.inactiveSelectionBackground` / `editor.background`                                |   1.51:1 |    1.5:1 | Pass   |
| santi020k dark     | `editor.selectionBackground` / `editor.selectionHighlightBackground`                      |   1.60:1 |    1.4:1 | Pass   |
| santi020k dark     | `editor.selectionBackground` / `editor.inactiveSelectionBackground`                       |   1.33:1 |    1.2:1 | Pass   |
| santi020k dark     | `editor.foreground` / `editor.selectionBackground`                                        |   5.48:1 |    4.5:1 | Pass   |
| santi020k dark     | `editor.foreground` / `editor.inactiveSelectionBackground`                                |   7.29:1 |    4.5:1 | Pass   |
| santi020k dark     | `editorWhitespace.foreground` / `editor.background`                                       |   6.47:1 |      3:1 | Pass   |
| santi020k dark     | `editorWhitespace.foreground` / `editor.selectionBackground`                              |   3.22:1 |      3:1 | Pass   |
| santi020k dark     | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground`                      |   4.28:1 |      3:1 | Pass   |
| santi020k dark     | `editorError.foreground` / `editor.background`                                            |   6.53:1 |      3:1 | Pass   |
| santi020k dark     | `editorError.foreground` / `editor.selectionBackground`                                   |   3.25:1 |      3:1 | Pass   |
| santi020k dark     | `editorError.foreground` / `editor.inactiveSelectionBackground`                           |   4.32:1 |      3:1 | Pass   |
| santi020k dark     | `editorWarning.foreground` / `editor.background`                                          |   9.70:1 |      3:1 | Pass   |
| santi020k dark     | `editorWarning.foreground` / `editor.selectionBackground`                                 |   4.83:1 |      3:1 | Pass   |
| santi020k dark     | `editorWarning.foreground` / `editor.inactiveSelectionBackground`                         |   6.42:1 |      3:1 | Pass   |
| santi020k dark     | `editorInfo.foreground` / `editor.background`                                             |   7.06:1 |      3:1 | Pass   |
| santi020k dark     | `editorInfo.foreground` / `editor.selectionBackground`                                    |   3.52:1 |      3:1 | Pass   |
| santi020k dark     | `editorInfo.foreground` / `editor.inactiveSelectionBackground`                            |   4.68:1 |      3:1 | Pass   |
| santi020k dark     | `editorHint.foreground` / `editor.background`                                             |   6.47:1 |      3:1 | Pass   |
| santi020k dark     | `editorHint.foreground` / `editor.selectionBackground`                                    |   3.22:1 |      3:1 | Pass   |
| santi020k dark     | `editorHint.foreground` / `editor.inactiveSelectionBackground`                            |   4.28:1 |      3:1 | Pass   |
| santi020k light    | `editor.foreground` / `editor.background`                                                 |  11.41:1 |    4.5:1 | Pass   |
| santi020k light    | `foreground` / `editor.background`                                                        |  11.41:1 |    4.5:1 | Pass   |
| santi020k light    | `input.foreground` / `input.background`                                                   |  14.50:1 |    4.5:1 | Pass   |
| santi020k light    | `button.foreground` / `button.background`                                                 |  11.41:1 |    4.5:1 | Pass   |
| santi020k light    | `quickInput.foreground` / `quickInput.background`                                         |  10.92:1 |    4.5:1 | Pass   |
| santi020k light    | `notifications.foreground` / `notifications.background`                                   |  10.92:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.foreground` / `terminal.background`                                             |  11.41:1 |    4.5:1 | Pass   |
| santi020k light    | `statusBar.foreground` / `statusBar.background`                                           |   6.42:1 |    4.5:1 | Pass   |
| santi020k light    | `tab.activeForeground` / `tab.activeBackground`                                           |  11.41:1 |    4.5:1 | Pass   |
| santi020k light    | `tab.activeBorder` / `tab.activeBackground`                                               |   5.75:1 |      3:1 | Pass   |
| santi020k light    | `tab.inactiveForeground` / `tab.inactiveBackground`                                       |   4.93:1 |    4.5:1 | Pass   |
| santi020k light    | `tab.hoverForeground` / `tab.hoverBackground`                                             |  10.54:1 |    4.5:1 | Pass   |
| santi020k light    | `tab.unfocusedActiveForeground` / `tab.unfocusedActiveBackground`                         |   7.34:1 |    4.5:1 | Pass   |
| santi020k light    | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground`                     |   4.82:1 |    4.5:1 | Pass   |
| santi020k light    | `titleBar.activeForeground` / `titleBar.activeBackground`                                 |   9.63:1 |    4.5:1 | Pass   |
| santi020k light    | `titleBar.inactiveForeground` / `titleBar.inactiveBackground`                             |   6.66:1 |    4.5:1 | Pass   |
| santi020k light    | `activityBar.activeBorder` / `activityBar.background`                                     |   4.85:1 |      3:1 | Pass   |
| santi020k light    | `activityBar.inactiveForeground` / `activityBar.background`                               |   4.93:1 |      3:1 | Pass   |
| santi020k light    | `button.secondaryForeground` / `button.secondaryBackground`                               |   9.99:1 |    4.5:1 | Pass   |
| santi020k light    | `editorGhostText.foreground` / `editor.background`                                        |   5.34:1 |    4.5:1 | Pass   |
| santi020k light    | `editorGhostText.foreground` / `editor.lineHighlightBackground`                           |   5.02:1 |    4.5:1 | Pass   |
| santi020k light    | `editor.inlineValuesForeground` / `editor.inlineValuesBackground`                         |   8.70:1 |    4.5:1 | Pass   |
| santi020k light    | `editorInlayHint.foreground` / `editorInlayHint.background`                               |   8.93:1 |    4.5:1 | Pass   |
| santi020k light    | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground`             |   9.05:1 |    4.5:1 | Pass   |
| santi020k light    | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground`                       |   9.27:1 |    4.5:1 | Pass   |
| santi020k light    | `editor.findMatchForeground` / `editor.findMatchBackground`                               |  10.85:1 |    4.5:1 | Pass   |
| santi020k light    | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground`             |  12.55:1 |    4.5:1 | Pass   |
| santi020k light    | `statusBar.debuggingForeground` / `statusBar.debuggingBackground`                         |   7.66:1 |    4.5:1 | Pass   |
| santi020k light    | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background`              |   6.43:1 |    4.5:1 | Pass   |
| santi020k light    | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground`   |   6.25:1 |      3:1 | Pass   |
| santi020k light    | `inlineChatInput.foreground` / `inlineChatInput.background`                               |  14.50:1 |    4.5:1 | Pass   |
| santi020k light    | `input.placeholderForeground` / `input.background`                                        |   5.84:1 |      3:1 | Pass   |
| santi020k light    | `dropdown.foreground` / `dropdown.background`                                             |   7.28:1 |    4.5:1 | Pass   |
| santi020k light    | `editorWidget.foreground` / `editorWidget.background`                                     |  10.92:1 |    4.5:1 | Pass   |
| santi020k light    | `editorSuggestWidget.foreground` / `editorSuggestWidget.background`                       |  10.92:1 |    4.5:1 | Pass   |
| santi020k light    | `list.activeSelectionForeground` / `list.activeSelectionBackground`                       |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground`                   |   7.87:1 |    4.5:1 | Pass   |
| santi020k light    | `list.hoverForeground` / `list.hoverBackground`                                           |   9.81:1 |    4.5:1 | Pass   |
| santi020k light    | `sideBar.foreground` / `sideBar.background`                                               |   7.03:1 |    4.5:1 | Pass   |
| santi020k light    | `menu.foreground` / `menu.background`                                                     |   7.28:1 |    4.5:1 | Pass   |
| santi020k light    | `menu.selectionForeground` / `menu.selectionBackground`                                   |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `editorLineNumber.foreground` / `editor.background`                                       |   5.03:1 |      3:1 | Pass   |
| santi020k light    | `textLink.foreground` / `editor.background`                                               |   6.72:1 |    4.5:1 | Pass   |
| santi020k light    | `editorLineNumber.activeForeground` / `editor.background`                                 |   7.16:1 |    4.5:1 | Pass   |
| santi020k light    | `editorCodeLens.foreground` / `editor.background`                                         |   5.34:1 |    4.5:1 | Pass   |
| santi020k light    | `editorCursor.foreground` / `editor.background`                                           |   7.16:1 |      3:1 | Pass   |
| santi020k light    | `editorMultiCursor.secondary.foreground` / `editor.background`                            |   5.75:1 |      3:1 | Pass   |
| santi020k light    | `editor.findMatchBorder` / `editor.background`                                            |   5.76:1 |      3:1 | Pass   |
| santi020k light    | `input.foreground` / `selection.background`                                               |   4.60:1 |    4.5:1 | Pass   |
| santi020k light    | `selection.background` / `input.background`                                               |   3.15:1 |      3:1 | Pass   |
| santi020k light    | `input.border` / `input.background`                                                       |   3.40:1 |      3:1 | Pass   |
| santi020k light    | `focusBorder` / `input.background`                                                        |   7.16:1 |      3:1 | Pass   |
| santi020k light    | `inlineChatInput.placeholderForeground` / `inlineChatInput.background`                    |   5.84:1 |      3:1 | Pass   |
| santi020k light    | `button.foreground` / `button.hoverBackground`                                            |   7.16:1 |    4.5:1 | Pass   |
| santi020k light    | `button.secondaryForeground` / `button.secondaryHoverBackground`                          |   9.10:1 |    4.5:1 | Pass   |
| santi020k light    | `extensionButton.prominentForeground` / `extensionButton.prominentBackground`             |   7.08:1 |    4.5:1 | Pass   |
| santi020k light    | `extensionButton.prominentForeground` / `extensionButton.prominentHoverBackground`        |   5.42:1 |    4.5:1 | Pass   |
| santi020k light    | `statusBarItem.warningForeground` / `statusBarItem.warningBackground`                     |   5.97:1 |    4.5:1 | Pass   |
| santi020k light    | `list.activeSelectionBackground` / `list.hoverBackground`                                 |   1.74:1 |    1.5:1 | Pass   |
| santi020k light    | `list.inactiveSelectionBackground` / `list.hoverBackground`                               |   1.25:1 |   1.15:1 | Pass   |
| santi020k light    | `list.focusForeground` / `list.focusBackground`                                           |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `list.focusHighlightForeground` / `list.focusBackground`                                  |   4.70:1 |    4.5:1 | Pass   |
| santi020k light    | `list.focusOutline` / `sideBar.background`                                                |   6.61:1 |      3:1 | Pass   |
| santi020k light    | `quickInputList.focusForeground` / `quickInputList.focusBackground`                       |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground`              |   4.70:1 |    4.5:1 | Pass   |
| santi020k light    | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground`       |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` |   4.70:1 |    4.5:1 | Pass   |
| santi020k light    | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground`               |   6.25:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.selectionBackground` / `terminal.background`                                    |   8.24:1 |      3:1 | Pass   |
| santi020k light    | `terminal.selectionForeground` / `terminal.selectionBackground`                           |   8.24:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground`                   |   5.19:1 |    4.5:1 | Pass   |
| santi020k light    | `terminalCursor.background` / `terminalCursor.foreground`                                 |   7.16:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlack` / `terminal.background`                                              |  12.10:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlack` / `terminal.findMatchBackground`                                     |  11.22:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground`                            |  11.60:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiRed` / `terminal.background`                                                |   6.01:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiRed` / `terminal.findMatchBackground`                                       |   5.58:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiRed` / `terminal.findMatchHighlightBackground`                              |   5.76:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiGreen` / `terminal.background`                                              |   6.29:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiGreen` / `terminal.findMatchBackground`                                     |   5.83:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground`                            |   6.02:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiYellow` / `terminal.background`                                             |   6.07:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiYellow` / `terminal.findMatchBackground`                                    |   5.63:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground`                           |   5.82:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlue` / `terminal.background`                                               |   6.17:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlue` / `terminal.findMatchBackground`                                      |   5.72:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground`                             |   5.91:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiMagenta` / `terminal.background`                                            |   6.72:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiMagenta` / `terminal.findMatchBackground`                                   |   6.23:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground`                          |   6.44:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiCyan` / `terminal.background`                                               |   5.91:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiCyan` / `terminal.findMatchBackground`                                      |   5.48:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground`                             |   5.66:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiWhite` / `terminal.background`                                              |   7.60:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiWhite` / `terminal.findMatchBackground`                                     |   7.05:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground`                            |   7.29:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlack` / `terminal.background`                                        |   5.50:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlack` / `terminal.findMatchBackground`                               |   5.10:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground`                      |   5.27:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightRed` / `terminal.background`                                          |   5.07:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightRed` / `terminal.findMatchBackground`                                 |   4.70:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground`                        |   4.86:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightGreen` / `terminal.background`                                        |   5.11:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightGreen` / `terminal.findMatchBackground`                               |   4.74:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground`                      |   4.90:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightYellow` / `terminal.background`                                       |   5.14:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightYellow` / `terminal.findMatchBackground`                              |   4.76:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground`                     |   4.92:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlue` / `terminal.background`                                         |   4.91:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlue` / `terminal.findMatchBackground`                                |   4.56:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground`                       |   4.71:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightMagenta` / `terminal.background`                                      |   5.52:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground`                             |   5.12:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground`                    |   5.29:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightCyan` / `terminal.background`                                         |   5.06:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightCyan` / `terminal.findMatchBackground`                                |   4.70:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground`                       |   4.85:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightWhite` / `terminal.background`                                        |  14.69:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightWhite` / `terminal.findMatchBackground`                               |  13.62:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground`                      |  14.07:1 |    4.5:1 | Pass   |
| santi020k light    | `terminal.findMatchBorder` / `terminal.background`                                        |   5.76:1 |      3:1 | Pass   |
| santi020k light    | `terminal.findMatchHighlightBorder` / `terminal.background`                               |   3.35:1 |      3:1 | Pass   |
| santi020k light    | `editorIndentGuide.activeBackground1` / `editor.background`                               |   3.40:1 |      3:1 | Pass   |
| santi020k light    | `editorBracketPairGuide.activeBackground1` / `editor.background`                          |   4.22:1 |      3:1 | Pass   |
| santi020k light    | `editorBracketPairGuide.activeBackground2` / `editor.background`                          |   3.72:1 |      3:1 | Pass   |
| santi020k light    | `editorBracketPairGuide.activeBackground3` / `editor.background`                          |   3.71:1 |      3:1 | Pass   |
| santi020k light    | `editorGutter.addedBackground` / `editor.background`                                      |   4.44:1 |      3:1 | Pass   |
| santi020k light    | `editorGutter.deletedBackground` / `editor.background`                                    |   4.21:1 |      3:1 | Pass   |
| santi020k light    | `editorGutter.modifiedBackground` / `editor.background`                                   |   4.01:1 |      3:1 | Pass   |
| santi020k light    | `debugIcon.breakpointForeground` / `editor.background`                                    |   5.21:1 |      3:1 | Pass   |
| santi020k light    | `editorBracketMatch.border` / `editor.background`                                         |   7.16:1 |      3:1 | Pass   |
| santi020k light    | `editor.selectionBackground` / `editor.background`                                        |   2.02:1 |      2:1 | Pass   |
| santi020k light    | `editor.inactiveSelectionBackground` / `editor.background`                                |   1.54:1 |    1.5:1 | Pass   |
| santi020k light    | `editor.selectionBackground` / `editor.selectionHighlightBackground`                      |   1.70:1 |    1.4:1 | Pass   |
| santi020k light    | `editor.selectionBackground` / `editor.inactiveSelectionBackground`                       |   1.32:1 |    1.2:1 | Pass   |
| santi020k light    | `editor.foreground` / `editor.selectionBackground`                                        |   5.63:1 |    4.5:1 | Pass   |
| santi020k light    | `editor.foreground` / `editor.inactiveSelectionBackground`                                |   7.43:1 |    4.5:1 | Pass   |
| santi020k light    | `editorWhitespace.foreground` / `editor.background`                                       |   6.41:1 |      3:1 | Pass   |
| santi020k light    | `editorWhitespace.foreground` / `editor.selectionBackground`                              |   3.16:1 |      3:1 | Pass   |
| santi020k light    | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground`                      |   4.17:1 |      3:1 | Pass   |
| santi020k light    | `editorError.foreground` / `editor.background`                                            |   6.41:1 |      3:1 | Pass   |
| santi020k light    | `editorError.foreground` / `editor.selectionBackground`                                   |   3.17:1 |      3:1 | Pass   |
| santi020k light    | `editorError.foreground` / `editor.inactiveSelectionBackground`                           |   4.17:1 |      3:1 | Pass   |
| santi020k light    | `editorWarning.foreground` / `editor.background`                                          |   6.19:1 |      3:1 | Pass   |
| santi020k light    | `editorWarning.foreground` / `editor.selectionBackground`                                 |   3.06:1 |      3:1 | Pass   |
| santi020k light    | `editorWarning.foreground` / `editor.inactiveSelectionBackground`                         |   4.03:1 |      3:1 | Pass   |
| santi020k light    | `editorInfo.foreground` / `editor.background`                                             |   7.03:1 |      3:1 | Pass   |
| santi020k light    | `editorInfo.foreground` / `editor.selectionBackground`                                    |   3.47:1 |      3:1 | Pass   |
| santi020k light    | `editorInfo.foreground` / `editor.inactiveSelectionBackground`                            |   4.58:1 |      3:1 | Pass   |
| santi020k light    | `editorHint.foreground` / `editor.background`                                             |   6.41:1 |      3:1 | Pass   |
| santi020k light    | `editorHint.foreground` / `editor.selectionBackground`                                    |   3.16:1 |      3:1 | Pass   |
| santi020k light    | `editorHint.foreground` / `editor.inactiveSelectionBackground`                            |   4.17:1 |      3:1 | Pass   |
| santi020k hc dark  | `editor.foreground` / `editor.background`                                                 |  17.05:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `foreground` / `editor.background`                                                        |  17.05:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `input.foreground` / `input.background`                                                   |  15.59:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `button.foreground` / `button.background`                                                 |   6.99:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `quickInput.foreground` / `quickInput.background`                                         |  16.66:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `notifications.foreground` / `notifications.background`                                   |  16.66:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.foreground` / `terminal.background`                                             |  17.35:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `statusBar.foreground` / `statusBar.background`                                           |  10.11:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `tab.activeForeground` / `tab.activeBackground`                                           |  17.05:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `tab.activeBorder` / `tab.activeBackground`                                               |   6.10:1 |      3:1 | Pass   |
| santi020k hc dark  | `tab.inactiveForeground` / `tab.inactiveBackground`                                       |  10.11:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `tab.hoverForeground` / `tab.hoverBackground`                                             |  15.59:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `tab.unfocusedActiveForeground` / `tab.unfocusedActiveBackground`                         |   9.93:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground`                     |   9.03:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `titleBar.activeForeground` / `titleBar.activeBackground`                                 |  13.83:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `titleBar.inactiveForeground` / `titleBar.inactiveBackground`                             |  10.11:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `activityBar.activeBorder` / `activityBar.background`                                     |   6.21:1 |      3:1 | Pass   |
| santi020k hc dark  | `activityBar.inactiveForeground` / `activityBar.background`                               |  10.11:1 |      3:1 | Pass   |
| santi020k hc dark  | `button.secondaryForeground` / `button.secondaryBackground`                               |  11.74:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorGhostText.foreground` / `editor.background`                                        |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorGhostText.foreground` / `editor.lineHighlightBackground`                           |   7.28:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editor.inlineValuesForeground` / `editor.inlineValuesBackground`                         |  11.29:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorInlayHint.foreground` / `editorInlayHint.background`                               |   8.92:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground`             |   8.92:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground`                       |   8.62:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editor.findMatchForeground` / `editor.findMatchBackground`                               |   9.99:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground`             |  13.40:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `statusBar.debuggingForeground` / `statusBar.debuggingBackground`                         |   9.30:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background`              |   7.59:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground`   |   7.76:1 |      3:1 | Pass   |
| santi020k hc dark  | `inlineChatInput.foreground` / `inlineChatInput.background`                               |  15.59:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `input.placeholderForeground` / `input.background`                                        |   9.08:1 |      3:1 | Pass   |
| santi020k hc dark  | `dropdown.foreground` / `dropdown.background`                                             |  13.28:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorWidget.foreground` / `editorWidget.background`                                     |  16.66:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorSuggestWidget.foreground` / `editorSuggestWidget.background`                       |  16.66:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.activeSelectionForeground` / `list.activeSelectionBackground`                       |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground`                   |   7.74:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.hoverForeground` / `list.hoverBackground`                                           |  15.59:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `sideBar.foreground` / `sideBar.background`                                               |  13.28:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `menu.foreground` / `menu.background`                                                     |  13.28:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `menu.selectionForeground` / `menu.selectionBackground`                                   |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorLineNumber.foreground` / `editor.background`                                       |   8.87:1 |      3:1 | Pass   |
| santi020k hc dark  | `textLink.foreground` / `editor.background`                                               |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorLineNumber.activeForeground` / `editor.background`                                 |   9.65:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorCodeLens.foreground` / `editor.background`                                         |   8.87:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorCursor.foreground` / `editor.background`                                           |   9.65:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorMultiCursor.secondary.foreground` / `editor.background`                            |   6.10:1 |      3:1 | Pass   |
| santi020k hc dark  | `editor.findMatchBorder` / `editor.background`                                            |  12.43:1 |      3:1 | Pass   |
| santi020k hc dark  | `input.foreground` / `selection.background`                                               |   4.85:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `selection.background` / `input.background`                                               |   3.21:1 |      3:1 | Pass   |
| santi020k hc dark  | `input.border` / `input.background`                                                       |   8.12:1 |      3:1 | Pass   |
| santi020k hc dark  | `focusBorder` / `input.background`                                                        |   8.82:1 |      3:1 | Pass   |
| santi020k hc dark  | `inlineChatInput.placeholderForeground` / `inlineChatInput.background`                    |   9.08:1 |      3:1 | Pass   |
| santi020k hc dark  | `button.foreground` / `button.hoverBackground`                                            |   5.26:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `button.secondaryForeground` / `button.secondaryHoverBackground`                          |  11.12:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `extensionButton.prominentForeground` / `extensionButton.prominentBackground`             |   6.99:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `extensionButton.prominentForeground` / `extensionButton.prominentHoverBackground`        |   5.26:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `statusBarItem.warningForeground` / `statusBarItem.warningBackground`                     |  13.51:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.activeSelectionBackground` / `list.hoverBackground`                                 |   7.10:1 |    1.5:1 | Pass   |
| santi020k hc dark  | `list.inactiveSelectionBackground` / `list.hoverBackground`                               |   2.01:1 |   1.15:1 | Pass   |
| santi020k hc dark  | `list.focusForeground` / `list.focusBackground`                                           |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.focusHighlightForeground` / `list.focusBackground`                                  |   5.50:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `list.focusOutline` / `sideBar.background`                                                |  19.68:1 |      3:1 | Pass   |
| santi020k hc dark  | `quickInputList.focusForeground` / `quickInputList.focusBackground`                       |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground`              |   5.50:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground`       |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` |   5.50:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground`               |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.selectionBackground` / `terminal.background`                                    |   7.90:1 |      3:1 | Pass   |
| santi020k hc dark  | `terminal.selectionForeground` / `terminal.selectionBackground`                           |   7.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground`                   |   5.51:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminalCursor.background` / `terminalCursor.foreground`                                 |   6.10:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlack` / `terminal.background`                                              |   6.76:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlack` / `terminal.findMatchBackground`                                     |   5.37:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground`                            |   6.09:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiRed` / `terminal.background`                                                |   7.62:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiRed` / `terminal.findMatchBackground`                                       |   6.05:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiRed` / `terminal.findMatchHighlightBackground`                              |   6.86:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiGreen` / `terminal.background`                                              |  12.31:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiGreen` / `terminal.findMatchBackground`                                     |   9.77:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground`                            |  11.10:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiYellow` / `terminal.background`                                             |  12.65:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiYellow` / `terminal.findMatchBackground`                                    |  10.04:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground`                           |  11.40:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlue` / `terminal.background`                                               |   6.41:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlue` / `terminal.findMatchBackground`                                      |   5.09:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground`                             |   5.77:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiMagenta` / `terminal.background`                                            |   7.90:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiMagenta` / `terminal.findMatchBackground`                                   |   6.27:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground`                          |   7.12:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiCyan` / `terminal.background`                                               |  10.58:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiCyan` / `terminal.findMatchBackground`                                      |   8.40:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground`                             |   9.53:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiWhite` / `terminal.background`                                              |  13.83:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiWhite` / `terminal.findMatchBackground`                                     |  10.98:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground`                            |  12.46:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlack` / `terminal.background`                                        |   9.03:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlack` / `terminal.findMatchBackground`                               |   7.17:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground`                      |   8.14:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightRed` / `terminal.background`                                          |   9.42:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightRed` / `terminal.findMatchBackground`                                 |   7.47:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground`                        |   8.48:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightGreen` / `terminal.background`                                        |  12.78:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightGreen` / `terminal.findMatchBackground`                               |  10.14:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground`                      |  11.51:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightYellow` / `terminal.background`                                       |  15.77:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightYellow` / `terminal.findMatchBackground`                              |  12.51:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground`                     |  14.20:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlue` / `terminal.background`                                         |   8.83:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlue` / `terminal.findMatchBackground`                                |   7.01:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground`                       |   7.96:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightMagenta` / `terminal.background`                                      |   9.82:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground`                             |   7.79:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground`                    |   8.85:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightCyan` / `terminal.background`                                         |  12.69:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightCyan` / `terminal.findMatchBackground`                                |  10.07:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground`                       |  11.43:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightWhite` / `terminal.background`                                        |  17.35:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightWhite` / `terminal.findMatchBackground`                               |  13.78:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground`                      |  15.64:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `terminal.findMatchBorder` / `terminal.background`                                        |  12.65:1 |      3:1 | Pass   |
| santi020k hc dark  | `terminal.findMatchHighlightBorder` / `terminal.background`                               |   6.74:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorIndentGuide.activeBackground1` / `editor.background`                               |   6.64:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorBracketPairGuide.activeBackground1` / `editor.background`                          |   4.29:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorBracketPairGuide.activeBackground2` / `editor.background`                          |   5.01:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorBracketPairGuide.activeBackground3` / `editor.background`                          |   5.86:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorGutter.addedBackground` / `editor.background`                                      |   6.02:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorGutter.deletedBackground` / `editor.background`                                    |   5.21:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorGutter.modifiedBackground` / `editor.background`                                   |   4.96:1 |      3:1 | Pass   |
| santi020k hc dark  | `debugIcon.breakpointForeground` / `editor.background`                                    |   7.49:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorBracketMatch.border` / `editor.background`                                         |   9.65:1 |      3:1 | Pass   |
| santi020k hc dark  | `editor.selectionBackground` / `editor.background`                                        |  12.00:1 |      3:1 | Pass   |
| santi020k hc dark  | `editor.inactiveSelectionBackground` / `editor.background`                                |   9.77:1 |    1.5:1 | Pass   |
| santi020k hc dark  | `editor.selectionBackground` / `editor.selectionHighlightBackground`                      |   9.71:1 |    1.4:1 | Pass   |
| santi020k hc dark  | `editor.selectionBackground` / `editor.inactiveSelectionBackground`                       |   1.23:1 |    1.2:1 | Pass   |
| santi020k hc dark  | `editor.selectionForeground` / `editor.selectionBackground`                               |  12.00:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editor.selectionForeground` / `editor.inactiveSelectionBackground`                       |   9.77:1 |    4.5:1 | Pass   |
| santi020k hc dark  | `editorWhitespace.foreground` / `editor.background`                                       |   3.06:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorWhitespace.foreground` / `editor.selectionBackground`                              |   3.92:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground`                      |   3.19:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorError.foreground` / `editor.background`                                            |   3.10:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorError.foreground` / `editor.selectionBackground`                                   |   3.87:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorError.foreground` / `editor.inactiveSelectionBackground`                           |   3.15:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorWarning.foreground` / `editor.background`                                          |   3.12:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorWarning.foreground` / `editor.selectionBackground`                                 |   3.85:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorWarning.foreground` / `editor.inactiveSelectionBackground`                         |   3.13:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorInfo.foreground` / `editor.background`                                             |   3.07:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorInfo.foreground` / `editor.selectionBackground`                                    |   3.91:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorInfo.foreground` / `editor.inactiveSelectionBackground`                            |   3.18:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorHint.foreground` / `editor.background`                                             |   3.06:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorHint.foreground` / `editor.selectionBackground`                                    |   3.92:1 |      3:1 | Pass   |
| santi020k hc dark  | `editorHint.foreground` / `editor.inactiveSelectionBackground`                            |   3.19:1 |      3:1 | Pass   |
| santi020k hc light | `editor.foreground` / `editor.background`                                                 |  18.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `foreground` / `editor.background`                                                        |  18.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `input.foreground` / `input.background`                                                   |  18.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `button.foreground` / `button.background`                                                 |  11.41:1 |    4.5:1 | Pass   |
| santi020k hc light | `quickInput.foreground` / `quickInput.background`                                         |  10.92:1 |    4.5:1 | Pass   |
| santi020k hc light | `notifications.foreground` / `notifications.background`                                   |  10.92:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.foreground` / `terminal.background`                                             |  18.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `statusBar.foreground` / `statusBar.background`                                           |  12.24:1 |    4.5:1 | Pass   |
| santi020k hc light | `tab.activeForeground` / `tab.activeBackground`                                           |  18.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `tab.activeBorder` / `tab.activeBackground`                                               |   8.70:1 |      3:1 | Pass   |
| santi020k hc light | `tab.inactiveForeground` / `tab.inactiveBackground`                                       |   4.93:1 |    4.5:1 | Pass   |
| santi020k hc light | `tab.hoverForeground` / `tab.hoverBackground`                                             |  10.54:1 |    4.5:1 | Pass   |
| santi020k hc light | `tab.unfocusedActiveForeground` / `tab.unfocusedActiveBackground`                         |   7.34:1 |    4.5:1 | Pass   |
| santi020k hc light | `tab.unfocusedInactiveForeground` / `tab.unfocusedInactiveBackground`                     |   4.82:1 |    4.5:1 | Pass   |
| santi020k hc light | `titleBar.activeForeground` / `titleBar.activeBackground`                                 |   9.63:1 |    4.5:1 | Pass   |
| santi020k hc light | `titleBar.inactiveForeground` / `titleBar.inactiveBackground`                             |   6.66:1 |    4.5:1 | Pass   |
| santi020k hc light | `activityBar.activeBorder` / `activityBar.background`                                     |   4.85:1 |      3:1 | Pass   |
| santi020k hc light | `activityBar.inactiveForeground` / `activityBar.background`                               |   4.93:1 |      3:1 | Pass   |
| santi020k hc light | `button.secondaryForeground` / `button.secondaryBackground`                               |   9.99:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorGhostText.foreground` / `editor.background`                                        |   5.57:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorGhostText.foreground` / `editor.lineHighlightBackground`                           |   5.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `editor.inlineValuesForeground` / `editor.inlineValuesBackground`                         |   8.62:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorInlayHint.foreground` / `editorInlayHint.background`                               |   8.62:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorInlayHint.parameterForeground` / `editorInlayHint.parameterBackground`             |   8.73:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorInlayHint.typeForeground` / `editorInlayHint.typeBackground`                       |   8.80:1 |    4.5:1 | Pass   |
| santi020k hc light | `editor.findMatchForeground` / `editor.findMatchBackground`                               |  11.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `editor.findMatchHighlightForeground` / `editor.findMatchHighlightBackground`             |  13.04:1 |    4.5:1 | Pass   |
| santi020k hc light | `statusBar.debuggingForeground` / `statusBar.debuggingBackground`                         |   7.66:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorSuggestWidget.highlightForeground` / `editorSuggestWidget.background`              |   6.43:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorSuggestWidget.selectedIconForeground` / `editorSuggestWidget.selectedBackground`   |   6.25:1 |      3:1 | Pass   |
| santi020k hc light | `inlineChatInput.foreground` / `inlineChatInput.background`                               |  14.50:1 |    4.5:1 | Pass   |
| santi020k hc light | `input.placeholderForeground` / `input.background`                                        |   6.10:1 |      3:1 | Pass   |
| santi020k hc light | `dropdown.foreground` / `dropdown.background`                                             |   7.28:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorWidget.foreground` / `editorWidget.background`                                     |  10.92:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorSuggestWidget.foreground` / `editorSuggestWidget.background`                       |  10.92:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.activeSelectionForeground` / `list.activeSelectionBackground`                       |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.inactiveSelectionForeground` / `list.inactiveSelectionBackground`                   |   7.87:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.hoverForeground` / `list.hoverBackground`                                           |   9.81:1 |    4.5:1 | Pass   |
| santi020k hc light | `sideBar.foreground` / `sideBar.background`                                               |  13.40:1 |    4.5:1 | Pass   |
| santi020k hc light | `menu.foreground` / `menu.background`                                                     |   7.28:1 |    4.5:1 | Pass   |
| santi020k hc light | `menu.selectionForeground` / `menu.selectionBackground`                                   |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorLineNumber.foreground` / `editor.background`                                       |   9.15:1 |      3:1 | Pass   |
| santi020k hc light | `textLink.foreground` / `editor.background`                                               |   7.01:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorLineNumber.activeForeground` / `editor.background`                                 |  11.75:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorCodeLens.foreground` / `editor.background`                                         |   5.57:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorCursor.foreground` / `editor.background`                                           |   7.47:1 |      3:1 | Pass   |
| santi020k hc light | `editorMultiCursor.secondary.foreground` / `editor.background`                            |   6.00:1 |      3:1 | Pass   |
| santi020k hc light | `editor.findMatchBorder` / `editor.background`                                            |   6.01:1 |      3:1 | Pass   |
| santi020k hc light | `input.foreground` / `selection.background`                                               |   5.51:1 |    4.5:1 | Pass   |
| santi020k hc light | `selection.background` / `input.background`                                               |   3.29:1 |      3:1 | Pass   |
| santi020k hc light | `input.border` / `input.background`                                                       |   9.15:1 |      3:1 | Pass   |
| santi020k hc light | `focusBorder` / `input.background`                                                        |   7.47:1 |      3:1 | Pass   |
| santi020k hc light | `inlineChatInput.placeholderForeground` / `inlineChatInput.background`                    |   5.84:1 |      3:1 | Pass   |
| santi020k hc light | `button.foreground` / `button.hoverBackground`                                            |   7.16:1 |    4.5:1 | Pass   |
| santi020k hc light | `button.secondaryForeground` / `button.secondaryHoverBackground`                          |   9.10:1 |    4.5:1 | Pass   |
| santi020k hc light | `extensionButton.prominentForeground` / `extensionButton.prominentBackground`             |   7.08:1 |    4.5:1 | Pass   |
| santi020k hc light | `extensionButton.prominentForeground` / `extensionButton.prominentHoverBackground`        |   5.42:1 |    4.5:1 | Pass   |
| santi020k hc light | `statusBarItem.warningForeground` / `statusBarItem.warningBackground`                     |   5.97:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.activeSelectionBackground` / `list.hoverBackground`                                 |   1.74:1 |    1.5:1 | Pass   |
| santi020k hc light | `list.inactiveSelectionBackground` / `list.hoverBackground`                               |   1.25:1 |   1.15:1 | Pass   |
| santi020k hc light | `list.focusForeground` / `list.focusBackground`                                           |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.focusHighlightForeground` / `list.focusBackground`                                  |   4.70:1 |    4.5:1 | Pass   |
| santi020k hc light | `list.focusOutline` / `sideBar.background`                                                |  16.02:1 |      3:1 | Pass   |
| santi020k hc light | `quickInputList.focusForeground` / `quickInputList.focusBackground`                       |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `quickInputList.focusHighlightForeground` / `quickInputList.focusBackground`              |   4.70:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorSuggestWidget.selectedForeground` / `editorSuggestWidget.selectedBackground`       |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorSuggestWidget.focusHighlightForeground` / `editorSuggestWidget.selectedBackground` |   4.70:1 |    4.5:1 | Pass   |
| santi020k hc light | `peekViewResult.selectionForeground` / `peekViewResult.selectionBackground`               |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.selectionBackground` / `terminal.background`                                    |  11.75:1 |      3:1 | Pass   |
| santi020k hc light | `terminal.selectionForeground` / `terminal.selectionBackground`                           |  11.75:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.selectionForeground` / `terminal.inactiveSelectionBackground`                   |   8.70:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminalCursor.background` / `terminalCursor.foreground`                                 |   7.16:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlack` / `terminal.background`                                              |  12.63:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlack` / `terminal.findMatchBackground`                                     |  11.65:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlack` / `terminal.findMatchHighlightBackground`                            |  12.04:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiRed` / `terminal.background`                                                |   6.28:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiRed` / `terminal.findMatchBackground`                                       |   5.79:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiRed` / `terminal.findMatchHighlightBackground`                              |   5.98:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiGreen` / `terminal.background`                                              |   6.56:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiGreen` / `terminal.findMatchBackground`                                     |   6.05:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiGreen` / `terminal.findMatchHighlightBackground`                            |   6.25:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiYellow` / `terminal.background`                                             |   6.34:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiYellow` / `terminal.findMatchBackground`                                    |   5.84:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiYellow` / `terminal.findMatchHighlightBackground`                           |   6.04:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlue` / `terminal.background`                                               |   6.44:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlue` / `terminal.findMatchBackground`                                      |   5.93:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBlue` / `terminal.findMatchHighlightBackground`                             |   6.13:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.background`                                            |   7.01:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.findMatchBackground`                                   |   6.46:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiMagenta` / `terminal.findMatchHighlightBackground`                          |   6.68:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiCyan` / `terminal.background`                                               |   6.17:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiCyan` / `terminal.findMatchBackground`                                      |   5.69:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiCyan` / `terminal.findMatchHighlightBackground`                             |   5.88:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiWhite` / `terminal.background`                                              |   7.94:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiWhite` / `terminal.findMatchBackground`                                     |   7.32:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiWhite` / `terminal.findMatchHighlightBackground`                            |   7.56:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.background`                                        |   5.74:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.findMatchBackground`                               |   5.29:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlack` / `terminal.findMatchHighlightBackground`                      |   5.47:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.background`                                          |   5.29:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.findMatchBackground`                                 |   4.88:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightRed` / `terminal.findMatchHighlightBackground`                        |   5.04:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.background`                                        |   5.34:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.findMatchBackground`                               |   4.92:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightGreen` / `terminal.findMatchHighlightBackground`                      |   5.08:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.background`                                       |   5.36:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.findMatchBackground`                              |   4.94:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightYellow` / `terminal.findMatchHighlightBackground`                     |   5.11:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.background`                                         |   5.13:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.findMatchBackground`                                |   4.73:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightBlue` / `terminal.findMatchHighlightBackground`                       |   4.89:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.background`                                      |   5.76:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.findMatchBackground`                             |   5.31:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightMagenta` / `terminal.findMatchHighlightBackground`                    |   5.49:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.background`                                         |   5.29:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.findMatchBackground`                                |   4.87:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightCyan` / `terminal.findMatchHighlightBackground`                       |   5.04:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.background`                                        |  15.33:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.findMatchBackground`                               |  14.13:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.ansiBrightWhite` / `terminal.findMatchHighlightBackground`                      |  14.60:1 |    4.5:1 | Pass   |
| santi020k hc light | `terminal.findMatchBorder` / `terminal.background`                                        |   6.01:1 |      3:1 | Pass   |
| santi020k hc light | `terminal.findMatchHighlightBorder` / `terminal.background`                               |   3.42:1 |      3:1 | Pass   |
| santi020k hc light | `editorIndentGuide.activeBackground1` / `editor.background`                               |   9.15:1 |      3:1 | Pass   |
| santi020k hc light | `editorBracketPairGuide.activeBackground1` / `editor.background`                          |   4.39:1 |      3:1 | Pass   |
| santi020k hc light | `editorBracketPairGuide.activeBackground2` / `editor.background`                          |   3.77:1 |      3:1 | Pass   |
| santi020k hc light | `editorBracketPairGuide.activeBackground3` / `editor.background`                          |   3.78:1 |      3:1 | Pass   |
| santi020k hc light | `editorGutter.addedBackground` / `editor.background`                                      |   4.57:1 |      3:1 | Pass   |
| santi020k hc light | `editorGutter.deletedBackground` / `editor.background`                                    |   4.33:1 |      3:1 | Pass   |
| santi020k hc light | `editorGutter.modifiedBackground` / `editor.background`                                   |   4.10:1 |      3:1 | Pass   |
| santi020k hc light | `debugIcon.breakpointForeground` / `editor.background`                                    |   5.44:1 |      3:1 | Pass   |
| santi020k hc light | `editorBracketMatch.border` / `editor.background`                                         |   7.47:1 |      3:1 | Pass   |
| santi020k hc light | `editor.selectionBackground` / `editor.background`                                        |  11.75:1 |      3:1 | Pass   |
| santi020k hc light | `editor.inactiveSelectionBackground` / `editor.background`                                |   9.61:1 |    1.5:1 | Pass   |
| santi020k hc light | `editor.selectionBackground` / `editor.selectionHighlightBackground`                      |   9.84:1 |    1.4:1 | Pass   |
| santi020k hc light | `editor.selectionBackground` / `editor.inactiveSelectionBackground`                       |   1.22:1 |    1.2:1 | Pass   |
| santi020k hc light | `editor.selectionForeground` / `editor.selectionBackground`                               |  11.75:1 |    4.5:1 | Pass   |
| santi020k hc light | `editor.selectionForeground` / `editor.inactiveSelectionBackground`                       |   9.61:1 |    4.5:1 | Pass   |
| santi020k hc light | `editorWhitespace.foreground` / `editor.background`                                       |   3.07:1 |      3:1 | Pass   |
| santi020k hc light | `editorWhitespace.foreground` / `editor.selectionBackground`                              |   3.82:1 |      3:1 | Pass   |
| santi020k hc light | `editorWhitespace.foreground` / `editor.inactiveSelectionBackground`                      |   3.13:1 |      3:1 | Pass   |
| santi020k hc light | `editorError.foreground` / `editor.background`                                            |   3.10:1 |      3:1 | Pass   |
| santi020k hc light | `editorError.foreground` / `editor.selectionBackground`                                   |   3.79:1 |      3:1 | Pass   |
| santi020k hc light | `editorError.foreground` / `editor.inactiveSelectionBackground`                           |   3.10:1 |      3:1 | Pass   |
| santi020k hc light | `editorWarning.foreground` / `editor.background`                                          |   3.03:1 |      3:1 | Pass   |
| santi020k hc light | `editorWarning.foreground` / `editor.selectionBackground`                                 |   3.87:1 |      3:1 | Pass   |
| santi020k hc light | `editorWarning.foreground` / `editor.inactiveSelectionBackground`                         |   3.17:1 |      3:1 | Pass   |
| santi020k hc light | `editorInfo.foreground` / `editor.background`                                             |   3.12:1 |      3:1 | Pass   |
| santi020k hc light | `editorInfo.foreground` / `editor.selectionBackground`                                    |   3.76:1 |      3:1 | Pass   |
| santi020k hc light | `editorInfo.foreground` / `editor.inactiveSelectionBackground`                            |   3.08:1 |      3:1 | Pass   |
| santi020k hc light | `editorHint.foreground` / `editor.background`                                             |   3.07:1 |      3:1 | Pass   |
| santi020k hc light | `editorHint.foreground` / `editor.selectionBackground`                                    |   3.82:1 |      3:1 | Pass   |
| santi020k hc light | `editorHint.foreground` / `editor.inactiveSelectionBackground`                            |   3.13:1 |      3:1 | Pass   |

## Website requirements

- Visible keyboard focus uses a two-pixel violet outline with offset.
- Light and dark modes are exposed through `color-scheme` and preserve readable foreground/background roles.
- Motion is disabled or reduced under `prefers-reduced-motion: reduce`.
- Theme controls have accessible labels and support keyboard navigation.

Source: [theme validator](../packages/santi020k-theme/scripts/validate-themes.mjs).
