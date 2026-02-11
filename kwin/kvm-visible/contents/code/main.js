/*
 *    KWin - KVM Window Screen Manager
 */

console.log("KVM Window Manager script loading");

/* ===============================
 *   Configuration
 * ================================= */

const LAPTOP_SCREEN_NAME = "eDP-1";
const DBUS_SERVICE = "org.local.fileservice";
const DBUS_PATH = "/org/local/fileservice";
const DBUS_INTERFACE = "org.local.fileservice.Files";
const DBUS_BUCKET = "kvm-windows-meta";

/* ===============================
 *   Utilities
 * ================================= */

function getAllScreens() {
    return workspace.screens || [];
}

function getAllClients() {
    return workspace.stackingOrder || [];
}

function findScreenByName(name) {
    const screens = getAllScreens();
    for (let i = 0; i < screens.length; ++i) {
        if (screens[i].name === name)
            return screens[i];
    }
    return null;
}

function getInternalId(client) {
    return client.internalId.toString().slice(1, -1);
}

function deleteMetadata(internalId) {
    callDBus(
        DBUS_SERVICE,
        DBUS_PATH,
        DBUS_INTERFACE,
        "DeleteFile",
        DBUS_BUCKET,
        internalId,
        function () {
            console.log("Deleted metadata for", internalId);
        }
    );
}

/* ===============================
 *   Move All To Laptop
 * ================================= */

function moveWindowsToLaptopScreen() {

    const targetScreen = findScreenByName(LAPTOP_SCREEN_NAME);

    if (!targetScreen) {
        console.log("Laptop screen not found:", LAPTOP_SCREEN_NAME);
        return;
    }

    const clients = getAllClients();

    console.log("Move: Found", clients.length, "windows total");

    for (let i = 0; i < clients.length; ++i) {

        const client = clients[i];

        if (!client || !client.normalWindow || !client.output)
            continue;

        if (client.output.name === targetScreen.name)
            continue;

        const internalId = getInternalId(client);

        const meta = {
            internal_id: internalId,
            screen_name: client.output.name
        };

        console.log(
            "Saving & moving",
            internalId,
            "from",
            client.output.name,
            "to",
            targetScreen.name
        );

        workspace.sendClientToScreen(client, targetScreen);

        callDBus(
            DBUS_SERVICE,
            DBUS_PATH,
            DBUS_INTERFACE,
            "WriteFile",
            DBUS_BUCKET,
            internalId,
            JSON.stringify(meta),
                 function () {}
        );
    }

    console.log("MoveWindowsToLaptopScreen: done");
}

/* ===============================
 *   Restore Windows
 * ================================= */

function restoreWindowsToScreen() {

    const clients = getAllClients();

    console.log("Restore: Found", clients.length, "windows total");

    for (let i = 0; i < clients.length; ++i) {

        const client = clients[i];

        if (!client || !client.normalWindow)
            continue;

        restoreClientIfNeeded(client);
    }

    console.log("restoreWindowsToScreen: scan complete");
}

function restoreClientIfNeeded(client) {

    const internalId = getInternalId(client);

    callDBus(
        DBUS_SERVICE,
        DBUS_PATH,
        DBUS_INTERFACE,
        "ReadFile",
        DBUS_BUCKET,
        internalId,
        function (reply) {

            if (!reply)
                return;

            let meta;
            try {
                meta = JSON.parse(reply);
            } catch (e) {
                console.log("Invalid JSON for", internalId);
                return;
            }

            if (!meta.screen_name)
                return;

            const targetScreen = findScreenByName(meta.screen_name);

            if (!targetScreen) {
                console.log("Saved screen no longer exists:", meta.screen_name);
                return;
            }

            // Window might have closed while DBus call was in flight
            if (!client || !client.output)
                return;

            if (client.output.name === targetScreen.name) {
                // Already correct — clean stale metadata
                deleteMetadata(internalId);
                return;
            }

            console.log(
                "Restoring",
                internalId,
                "from",
                client.output.name,
                "to",
                targetScreen.name
            );

            workspace.sendClientToScreen(client, targetScreen);

            // Delete metadata AFTER successful move
            deleteMetadata(internalId);
        }
    );
}

/* ===============================
 *   Shortcuts
 * ================================= */

try {

    registerShortcut(
        "moveWindowsToLaptopScreen",
        "Move all windows to laptop screen",
        "Meta+Shift+M",
        moveWindowsToLaptopScreen
    );

    registerShortcut(
        "restoreWindowsToScreen",
        "Restore all windows to their screen",
        "Meta+Shift+R",
        restoreWindowsToScreen
    );

    console.log("Shortcut registration succeeded");

} catch (e) {
    console.log("Shortcut registration FAILED:", e);
}
