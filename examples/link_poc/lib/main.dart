import 'package:app_links/app_links.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'recover_client.dart';

void main() {
  runApp(const LinkPocApp());
}

class LinkPocApp extends StatelessWidget {
  const LinkPocApp({super.key, this.client});

  final RecoverClient? client;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Link POC',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF1565C0)),
        useMaterial3: true,
      ),
      home: RecoverPage(client: client ?? RecoverClient()),
    );
  }
}

class RecoverPage extends StatefulWidget {
  const RecoverPage({super.key, required this.client});

  final RecoverClient client;

  @override
  State<RecoverPage> createState() => _RecoverPageState();
}

class _RecoverPageState extends State<RecoverPage> {
  final _userAgent = TextEditingController();
  Uri? _openedUri;
  RecoverResult? _result;
  Object? _failure;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _listenForDeepLinks();
  }

  @override
  void dispose() {
    _userAgent.dispose();
    super.dispose();
  }

  Future<void> _listenForDeepLinks() async {
    try {
      final links = AppLinks();
      final initial = await links.getInitialLink();
      if (initial != null && mounted) {
        setState(() => _openedUri = initial);
      }
      links.uriLinkStream.listen((uri) {
        if (mounted) setState(() => _openedUri = uri);
      });
    } on MissingPluginException {
      // Widget tests do not register the native plugin.
    } catch (_) {}
  }

  Future<void> _recover() async {
    setState(() {
      _loading = true;
      _failure = null;
    });
    try {
      final result = await widget.client.recover(userAgent: _userAgent.text);
      if (!mounted) return;
      setState(() => _result = result);
    } catch (error) {
      if (!mounted) return;
      setState(() => _failure = error);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Dynamic Link POC')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text(
            'Abra o link no navegador deste aparelho. Depois recupere o último clique da última hora. O servidor compara o IP e o User-Agent deste pedido com o clique gravado.',
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _userAgent,
            decoration: const InputDecoration(
              labelText: 'User-Agent do navegador',
              helperText:
                  'Vazio usa o User-Agent do app. Cole o do navegador para casar com o clique.',
              border: OutlineInputBorder(),
            ),
            minLines: 1,
            maxLines: 3,
          ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: _loading ? null : _recover,
            child: Text(_loading ? 'Consultando...' : 'Recuperar último clique'),
          ),
          const SizedBox(height: 20),
          if (_failure != null)
            Text(
              'Falha de rede: $_failure',
              style: TextStyle(color: Theme.of(context).colorScheme.error),
            ),
          if (_result != null) _ResultView(result: _result!),
          const Divider(height: 40),
          Text('Deep link', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          Text(
            _openedUri == null
                ? 'Nenhum. Com o app instalado, um toque em https://dusi.com.br abre este app.'
                : _openedUri.toString(),
          ),
        ],
      ),
    );
  }
}

class _ResultView extends StatelessWidget {
  const _ResultView({required this.result});

  final RecoverResult result;

  @override
  Widget build(BuildContext context) {
    if (result.error != null) {
      return Text('HTTP ${result.statusCode}: ${result.error}');
    }
    final link = result.link;
    if (link == null) {
      return const Text('Nenhum clique nesta hora para este IP e User-Agent.');
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Clique ${link.clickId}'),
        Text(link.name, style: Theme.of(context).textTheme.titleLarge),
        Text('Slug: ${link.slug}'),
        Text(link.targetUrl),
      ],
    );
  }
}
