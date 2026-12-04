import { portalDomainValue } from './portal-domain-field';

export function NativeAppSetup({ domain }: { domain: string }) {
  const host = portalDomainValue(domain) || 'links.exemplo.com';

  return (
    <section className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-2">No aplicativo</h2>
      <p className="text-sm text-gray-600 mb-4">
        Com o app instalado, um toque em{' '}
        <span className="font-medium text-gray-800">https://{host}/slug</span>{' '}
        abre o app. O package, o SHA-256, o bundle e o Team ID abaixo precisam
        ser os do binário instalado. Depois de mudar qualquer um deles,
        reinstale o app.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Android</h3>
          <p className="text-sm text-gray-600 mb-2">
            Na activity principal, declare o host com verificação automática. O
            SHA-256 é o do certificado que assina esse build. Debug e release
            usam certificados diferentes.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-800">{`<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="${host}" />
</intent-filter>`}</pre>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">iOS</h3>
          <p className="text-sm text-gray-600 mb-2">
            Ative Associated Domains no App ID e coloque o host no
            entitlements. O arquivo de associação usa{' '}
            <span className="font-medium text-gray-800">TEAMID.bundle</span>,
            igual à assinatura. O toque que abre o app vem de outro app, como
            Lembretes. Colar o endereço no Safari fica no Safari.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-800">{`<key>com.apple.developer.associated-domains</key>
<array>
  <string>applinks:${host}</string>
</array>`}</pre>
          <p className="mt-2 text-sm text-gray-600">
            Em desenvolvimento, use{' '}
            <span className="font-medium text-gray-800">
              applinks:{host}?mode=developer
            </span>{' '}
            para o aparelho ler o arquivo direto no servidor. Tire esse sufixo
            no build da loja.
          </p>
        </div>
      </div>
    </section>
  );
}
