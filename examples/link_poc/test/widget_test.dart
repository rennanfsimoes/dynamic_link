import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:link_poc/main.dart';
import 'package:link_poc/recover_client.dart';

class _FakeClient extends RecoverClient {
  _FakeClient(this._result);

  final RecoverResult _result;

  @override
  Future<RecoverResult> recover({String? userAgent}) async => _result;
}

void main() {
  testWidgets('shows the recovered link', (tester) async {
    final client = _FakeClient(
      const RecoverResult(
        statusCode: 200,
        link: RecoveredLink(
          clickId: 7,
          slug: 'promo',
          name: 'Campanha',
          targetUrl: 'https://example.com/promo',
          platformOverrides: null,
        ),
      ),
    );

    await tester.pumpWidget(LinkPocApp(client: client));
    await tester.tap(find.text('Recuperar último clique'));
    await tester.pump();

    expect(find.text('Campanha'), findsOneWidget);
    expect(find.text('Slug: promo'), findsOneWidget);
  });
}
