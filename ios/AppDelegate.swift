//
//  ExpoQuickActionsAppDelegate.swift
//  ExpoQuickActions
//
//  Created by Evan Bacon on 6/11/22.
//

import ExpoModulesCore

public class ExpoQuickActionsAppDelegate: ExpoAppDelegateSubscriber {

  public func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]? = nil) -> Bool {
    if let item = launchOptions?[.shortcutItem] as? UIApplicationShortcutItem {
      initialAction = item
    }
    return true
  }

  public func applicationDidBecomeActive(_ application: UIApplication) {
    hasBecomeActive = true
  }

  public func application(_ application: UIApplication, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
    // Under the UIKit scene lifecycle a cold-start shortcut is not in launchOptions. The scene
    // delegate forwards it here from the connection options, before the app first becomes active.
    // Any shortcut after that is a warm event, even if JS hasn't read the module yet. No JS listener
    // can exist before JS reads the module, so the cold-start one is only kept as `initial`.
    if !hasBecomeActive && !didExportInitialAction {
      initialAction = shortcutItem
    } else {
      NotificationCenter.default.post(name: Notification.Name(onQuickAction), object: shortcutItem)
    }
    completionHandler(true)
  }
}
