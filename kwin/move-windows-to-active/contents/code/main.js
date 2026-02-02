/*
    KWin - Move all windows to the active screen
*/

console.log("MoveWindowsToActiveScreen script loading");

function moveAllWindowsToActiveScreen() {
    var targetScreen = workspace.activeScreen;
    console.log("Name: ", targetScreen.name);
    console.log("MoveWindowsToActiveScreen: triggered, targetScreen =", targetScreen);

    var allClients = workspace.stackingOrder || [];
    console.log("Found", allClients.length, "windows total");

    for (var i = 0; i < allClients.length; ++i) {
        var client = allClients[i];

        if (client.normalWindow) {
            if(client.output.name != targetScreen.name) {
                workspace.sendClientToScreen(client, targetScreen)
            }

        }
    }

    console.log("MoveWindowsToActiveScreen: done");
}

// Register shortcut
try {
    registerShortcut(
        "MoveWindowsToActiveScreen",
        "Move all windows to active screen",
        "Meta+Shift+M",
        moveAllWindowsToActiveScreen
    );
    console.log("Shortcut registration succeeded");
} catch (e) {
    console.log("Shortcut registration FAILED:", e);
}

