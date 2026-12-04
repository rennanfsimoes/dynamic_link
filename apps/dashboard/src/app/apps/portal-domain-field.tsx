import {
  associationFileUrls,
  normalizePortalDomain,
} from '../dynamic-links/public-url';

export function portalDomainValue(value: string) {
  return normalizePortalDomain(value) || null;
}

export function PortalDomainField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const urls = associationFileUrls(value);

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Portal domain
      </label>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="links.example.com"
      />
      <p className="mt-2 text-sm text-gray-600">
        Host for this app&apos;s links. Android and iOS share it. Point its DNS
        to the portal. When the app is installed, the phone opens it from this
        host. Outro usuário não pode usar o mesmo domínio.
      </p>
      {urls && (
        <div className="mt-2 text-sm text-gray-700">
          <p className="break-all">
            <span className="font-medium">Android: </span>
            {urls.assetLinks}
          </p>
          <p className="break-all">
            <span className="font-medium">iOS: </span>
            {urls.appleAppSiteAssociation}
          </p>
        </div>
      )}
    </div>
  );
}
