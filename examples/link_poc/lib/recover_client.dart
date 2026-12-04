import 'dart:convert';

import 'package:http/http.dart' as http;

const recoverEndpoint =
    'https://us-central1-dynamic-link-fe.cloudfunctions.net/retrieveLinkPayload';

class RecoveredLink {
  const RecoveredLink({
    required this.clickId,
    required this.slug,
    required this.name,
    required this.targetUrl,
    required this.platformOverrides,
  });

  final int clickId;
  final String slug;
  final String name;
  final String targetUrl;
  final Object? platformOverrides;

  factory RecoveredLink.fromJson(Map<String, dynamic> json) {
    return RecoveredLink(
      clickId: json['click_id'] as int,
      slug: json['slug'] as String? ?? '',
      name: json['name'] as String? ?? '',
      targetUrl: json['target_url'] as String? ?? '',
      platformOverrides: json['platform_overrides'],
    );
  }
}

class RecoverResult {
  const RecoverResult({
    required this.statusCode,
    this.link,
    this.error,
  });

  final int statusCode;
  final RecoveredLink? link;
  final String? error;

  bool get isEmpty => statusCode == 200 && link == null && error == null;
}

class RecoverClient {
  RecoverClient({http.Client? httpClient, this.endpoint = recoverEndpoint})
      : _http = httpClient ?? http.Client();

  final http.Client _http;
  final String endpoint;

  Future<RecoverResult> recover({String? userAgent}) async {
    final headers = <String, String>{};
    final ua = userAgent?.trim();
    if (ua != null && ua.isNotEmpty) {
      headers['User-Agent'] = ua;
    }

    final response = await _http.get(Uri.parse(endpoint), headers: headers);
    Map<String, dynamic> body = {};
    if (response.body.isNotEmpty) {
      final decoded = jsonDecode(response.body);
      if (decoded is Map<String, dynamic>) {
        body = decoded;
      }
    }

    if (response.statusCode != 200) {
      return RecoverResult(
        statusCode: response.statusCode,
        error: body['error'] as String? ?? response.body,
      );
    }

    final link = body['link'];
    if (link is Map<String, dynamic>) {
      return RecoverResult(
        statusCode: response.statusCode,
        link: RecoveredLink.fromJson(link),
      );
    }
    return RecoverResult(statusCode: response.statusCode);
  }
}
