import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/fraunces";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Virtual Tour Baruppu&apos; · Tradisi Toraja 360°</title>
        <meta name="description" content="Tur virtual 360° tradisi budaya Baruppu', Toraja Utara: Ma'nene', Tongkonan, dan ritual adat dalam panorama interaktif." />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
