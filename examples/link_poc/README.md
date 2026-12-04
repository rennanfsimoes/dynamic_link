# Link POC

App de exemplo para o dynamic link. Na abertura ele consulta o último clique da última hora em `retrieveLinkPayload`. Com o app instalado, um toque em `https://dusi.com.br` abre este app.

O Flutter está fixado em 3.27.3 pelo FVM.

```bash
cd examples/link_poc
fvm flutter pub get
fvm flutter run
```

O servidor compara o IP e o User-Agent deste pedido com o clique gravado no navegador. Se o User-Agent do app for outro, cole o do navegador no campo da tela.

As configurações nativas para o Android e o iOS abrirem o link estão em [docs/deep-links.md](../../docs/deep-links.md).
