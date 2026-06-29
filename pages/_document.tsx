import * as React from "react";
import Document, {
  Html,
  Head,
  Main,
  NextScript,
  type DocumentContext,
  type DocumentInitialProps,
} from "next/document";
import type { AppType } from "next/app";
import type { EmotionCache } from "@emotion/react";
import createEmotionServer from "@emotion/server/create-instance";
import theme from "../lib/theme";
import createEmotionCache from "../lib/createEmotionCache";

type MyDocumentProps = DocumentInitialProps & {
  emotionStyleTags: React.ReactElement[];
};

export default class MyDocument extends Document<MyDocumentProps> {
  render() {
    return (
      <Html lang="en">
        <Head>
          <meta name="theme-color" content={theme.palette.primary.main} />
          <link rel="icon" href="/favicon.ico" />
          <link rel="preconnect" href="https://backend.reachdigital.dev" />
          <link rel="dns-prefetch" href="https://backend.reachdigital.dev" />
          {this.props.emotionStyleTags}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

MyDocument.getInitialProps = async (ctx: DocumentContext) => {
  const originalRenderPage = ctx.renderPage;
  const cache = createEmotionCache();
  const { extractCriticalToChunks } = createEmotionServer(cache);

  ctx.renderPage = () =>
    originalRenderPage({
      enhanceApp: (App) => {
        const AppWithEmotion = App as unknown as React.ComponentType<
          React.ComponentProps<AppType> & { emotionCache: EmotionCache }
        >;
        return function EnhanceApp(props: React.ComponentProps<AppType>) {
          return <AppWithEmotion emotionCache={cache} {...props} />;
        };
      },
    });

  const initialProps = await Document.getInitialProps(ctx);
  const emotionStyles = extractCriticalToChunks(initialProps.html);
  const emotionStyleTags = emotionStyles.styles.map((style) => (
    <style
      data-emotion={`${style.key} ${style.ids.join(" ")}`}
      key={style.key}
      dangerouslySetInnerHTML={{ __html: style.css }}
    />
  ));

  return {
    ...initialProps,
    emotionStyleTags,
  };
};
