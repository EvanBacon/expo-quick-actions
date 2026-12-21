import { AndroidImageProps, withAndroidAppIcon } from "./withAndroidAppIcon";
import { withIosImageAsset, IosImageProps } from "./withIosImageAssets";
import { ConfigPlugin, withDangerousMod } from "@expo/config-plugins";
import fs from "fs";
import path from "path";
import {
  withIosStaticQuickActions,
  IosStaticQuickActionProps,
} from "./withIosStaticActions";
// import { withShortcutsXMLBaseMod } from "./withShortcutsXML";
// import { withAndroidStaticActions } from "./withAndroidStaticActions";
import { validate } from "schema-utils";

import schema from "./options.json";

// The icons are looked up by name at runtime (`Resources.getIdentifier`), which resource shrinking cannot see.
const withAndroidIconKeepRules: ConfigPlugin<string[]> = (config, names) => {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const dir = path.join(
        config.modRequest.platformProjectRoot,
        "app/src/main/res/raw",
      );
      const file = path.join(dir, "expo_quick_actions_keep.xml");
      if (!names.length) {
        await fs.promises.rm(file, { force: true });
        return config;
      }
      await fs.promises.mkdir(dir, { recursive: true });
      const keep = names.map((name) => `@mipmap/${name}`).join(",");
      await fs.promises.writeFile(
        file,
        `<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="${keep}" />\n`,
      );
      return config;
    },
  ]);
};

const withQuickActions: ConfigPlugin<{
  // androidActions?: IosStaticQuickActionProps[];
  androidIcons?: Record<string, AndroidImageProps["src"]>;
  iosIcons?: Record<string, IosImageProps["src"]>;
  iosActions?: IosStaticQuickActionProps[];
}> = (config, props) => {
  // Support for `npx expo install` adding the plugin without any props.
  if (!props) {
    return config;
  }

  validate(schema as any, props);

  if (props.androidIcons) {
    Object.entries(props.androidIcons).forEach(([name, image]) => {
      config = withAndroidAppIcon(config, {
        name,
        src: image,
      });
    });
    config = withAndroidIconKeepRules(config, Object.keys(props.androidIcons));
  }

  if (props.iosIcons) {
    Object.entries(props.iosIcons).forEach(([name, image]) => {
      config = withIosImageAsset(config, {
        name,
        src: image,
      });
    });
  }

  if (props.iosActions) {
    config = withIosStaticQuickActions(config, props.iosActions);
  }

  //   if (props.androidActions) {
  //       withAndroidStaticActions(config, props.androidActions);
  //       // Run last
  //       withShortcutsXMLBaseMod(config);
  //   }

  return config;
};

module.exports = withQuickActions;
