"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const withAndroidAppIcon_1 = require("./withAndroidAppIcon");
const withIosImageAssets_1 = require("./withIosImageAssets");
const config_plugins_1 = require("@expo/config-plugins");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const withIosStaticActions_1 = require("./withIosStaticActions");
// import { withShortcutsXMLBaseMod } from "./withShortcutsXML";
// import { withAndroidStaticActions } from "./withAndroidStaticActions";
const schema_utils_1 = require("schema-utils");
const options_json_1 = __importDefault(require("./options.json"));
// The icons are looked up by name at runtime (`Resources.getIdentifier`), which resource shrinking cannot see.
const withAndroidIconKeepRules = (config, names) => {
    return (0, config_plugins_1.withDangerousMod)(config, [
        "android",
        async (config) => {
            const dir = path_1.default.join(config.modRequest.platformProjectRoot, "app/src/main/res/raw");
            const file = path_1.default.join(dir, "expo_quick_actions_keep.xml");
            if (!names.length) {
                await fs_1.default.promises.rm(file, { force: true });
                return config;
            }
            await fs_1.default.promises.mkdir(dir, { recursive: true });
            const keep = names.map((name) => `@mipmap/${name}`).join(",");
            await fs_1.default.promises.writeFile(file, `<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="${keep}" />\n`);
            return config;
        },
    ]);
};
const withQuickActions = (config, props) => {
    // Support for `npx expo install` adding the plugin without any props.
    if (!props) {
        return config;
    }
    (0, schema_utils_1.validate)(options_json_1.default, props);
    if (props.androidIcons) {
        Object.entries(props.androidIcons).forEach(([name, image]) => {
            config = (0, withAndroidAppIcon_1.withAndroidAppIcon)(config, {
                name,
                src: image,
            });
        });
        config = withAndroidIconKeepRules(config, Object.keys(props.androidIcons));
    }
    if (props.iosIcons) {
        Object.entries(props.iosIcons).forEach(([name, image]) => {
            config = (0, withIosImageAssets_1.withIosImageAsset)(config, {
                name,
                src: image,
            });
        });
    }
    if (props.iosActions) {
        config = (0, withIosStaticActions_1.withIosStaticQuickActions)(config, props.iosActions);
    }
    //   if (props.androidActions) {
    //       withAndroidStaticActions(config, props.androidActions);
    //       // Run last
    //       withShortcutsXMLBaseMod(config);
    //   }
    return config;
};
module.exports = withQuickActions;
