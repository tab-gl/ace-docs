---
title: "Ace ID SDK for iOS"
description: "Add Ace ID sign-in to an iOS app with the AceID Swift package: configuration, the authorization flow, callback handling and sign-out."
---

# Ace ID SDK for iOS

The iOS SDK is the `AceID` Swift package. It targets iOS 15 and newer, uses AppAuth-iOS
for the browser step, and authenticates users with Ace ID through OpenID Connect
Authorization Code with PKCE (`S256`).

- **Package:** `AceID` (Swift Package)
- **Source:** [`Sources/AceID`](https://github.com/tab-gl/aid-sdk/tree/main/Sources/AceID) in `tab-gl/aid-sdk`
- **Version:** `0.2.7` (a source tag and archive; there is no binary framework)
- **Swift Package Index:** [swiftpackageindex.com/tab-gl/aid-sdk](https://swiftpackageindex.com/tab-gl/aid-sdk)
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Add the package

In Xcode, choose **File → Add Package Dependencies**, enter
`https://github.com/tab-gl/aid-sdk`, and select version `0.2.7`. Add the `AceID` library
to your app target.

In a `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/tab-gl/aid-sdk", from: "0.2.7")
],
targets: [
    .target(name: "YourApp", dependencies: [.product(name: "AceID", package: "AceID")])
]
```

The package declares iOS 15 as its minimum and depends on
[AppAuth-iOS](https://github.com/openid/AppAuth-iOS) 1.7.6 or newer.

## Configure the client

```swift
import AceID

let configuration = try AceIDConfiguration(
    issuer: URL(string: "https://identity.ace-base.cc")!,
    clientID: "your-public-client-id",
    redirectURI: URL(string: "tab.aid.app:/oauth/callback")!
)

let client = AceIDClient(configuration: configuration)
```

`AceIDConfiguration` rejects an issuer that is not HTTPS (HTTP is allowed only for a
loopback host during development), a redirect URI that is neither HTTPS nor a registered
custom scheme, and a client ID that is empty or contains whitespace. Scopes default to
`openid`, `profile` and `email`.

Sessions are kept in the Keychain by default, in an account derived from the issuer and
client ID, so two clients never read each other's session. Pass a custom
`AceIDStateStore` to `AceIDClient(configuration:storage:)` if you need different storage.

## Sign in

```swift
client.signIn(presenting: viewController) { result in
    switch result {
    case .success(let session):
        print(session.claims)
    case .failure(let error):
        print("Sign-in failed:", error.localizedDescription)
    }
}
```

Forward the callback URL from your `SceneDelegate` or `AppDelegate` so the SDK can finish
the flow:

```swift
func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
    client.resumeAuthorizationFlow(with: url)
}
```

`signIn(presenting:additionalParameters:prefersEphemeralSession:completion:)` accepts extra
authorization parameters such as `max_age`, but refuses any parameter that would override
an OAuth security value (`client_id`, `redirect_uri`, `response_type`, `scope`, `state`,
`nonce`, the PKCE values, `grant_type`, `request`, `request_uri`).

## Session and sign-out

```swift
let session = try client.currentSession()        // nil when signed out
try client.clearSession()                        // local sign-out only
client.signOut(presenting: viewController) { _ in }   // provider logout, then local clear

// A valid access token, refreshed when it is within the leeway of expiry:
client.validAccessToken(leeway: 60) { result in
    if case .success(let token) = result { /* call your API */ }
}
```

`signOut` performs provider logout when the issuer advertises an end-session endpoint and
always clears local credentials, whether or not the provider redirects back.

## Security

- PKCE `S256` only; `state` and `nonce` are generated and checked by the SDK.
- ID-token signatures are verified against the issuer's JWKS; the app never parses a token itself.
- Keychain storage, separated per issuer and client ID.
- Additional authorization and logout parameters cannot override OAuth security values.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [Python](/projects/ace-id-sdk-python), [Go](/projects/ace-id-sdk-go), [Rust](/projects/ace-id-sdk-rust)
