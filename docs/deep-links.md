# Deep link no app

O link público é `https://<domínio do portal>/<slug>`. Com o app instalado, o sistema abre o app nesse toque. O portal publica os dois arquivos que autorizam isso, a partir do domínio e das plataformas cadastrados no app:

- Android: `https://<domínio>/.well-known/assetlinks.json`
- iOS: `https://<domínio>/.well-known/apple-app-site-association`

O domínio é um só para as duas plataformas. O pacote, o certificado, o bundle e o Team ID precisam ser os do binário que está no aparelho. Trocar qualquer um deles exige reinstalar o app: o sistema baixa esses arquivos na instalação.

## Android

No `AndroidManifest.xml`, a activity principal declara o host com verificação automática:

```xml
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" android:host="links.exemplo.com" />
</intent-filter>
```

No dashboard, a plataforma Android leva o package name e o SHA-256 do certificado que assina esse build. Debug e release têm certificados diferentes; o `assetlinks.json` precisa do que está instalado. O fingerprint sai de `./gradlew signingReport` ou de `keytool -list -v -keystore <keystore>`.

Um scheme próprio, como `dynamiclink://open`, é o fallback da página quando o app não abre pelo `https`. Ele não substitui o intent filter do host.

## iOS

No App ID, ligue a capability Associated Domains. No entitlements do target:

```xml
<key>com.apple.developer.associated-domains</key>
<array>
    <string>applinks:links.exemplo.com</string>
</array>
</dict>
```

O Xcode precisa apontar `CODE_SIGN_ENTITLEMENTS` para esse arquivo. Sem o domínio na assinatura, o sistema nem consulta o arquivo.

No dashboard, a plataforma iOS leva o bundle id e o Apple Team ID. O arquivo monta o app id `TEAMID.bundle`. Os dois valores têm de ser os da assinatura. Na POC, o time é `688RHAFC69` e o bundle é `app.dynamiclink.linkPoc`, então o arquivo precisa listar `688RHAFC69.app.dynamiclink.linkPoc`.

O toque que abre o app vem de outro app, como Lembretes ou Mensagens. Digitar o endereço no Safari, ou seguir um link já dentro de `links.exemplo.com`, fica no Safari.

A Apple guarda uma cópia do arquivo. Depois de corrigir o Team ID, apague o app e instale de novo, e espere essa cópia atualizar. Em desenvolvimento, `applinks:links.exemplo.com?mode=developer` faz o aparelho ler o arquivo direto no servidor. Esse sufixo fica de fora do build de loja.

No simulador, o Xcode tira o associated domain da assinatura quando o perfil não inclui a capability. A assinatura instalada tem de conter `com.apple.developer.associated-domains`. Confira com `codesign -d --entitlements :- <App.app>`.
