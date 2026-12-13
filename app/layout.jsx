import { headers } from "next/headers";
import Script from "next/script";
import { B612, Mukta } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SkipLink from "@/components/SkipLink";
import RevealObserver from "@/components/RevealObserver";
import "./globals.css";

const b612 = B612({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-b612",
});

const mukta = Mukta({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-mukta",
});

const FAVICON_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230a0a0a'/%3E%3Cpath d='M6 7l10 19L26 7h-4.4L16 17.8 10.4 7H6z' fill='%23FF7900'/%3E%3C/svg%3E";

export const viewport = {
  themeColor: "#0a0a0a",
};

export const metadata = {
  title: "VeVuild Technologies — Software, AI & Connected Mobility",
  description:
    "Intelligent software, AI, IoT and connected mobility solutions for modern businesses.",
  icons: {
    icon: FAVICON_DATA_URI,
  },
  openGraph: {
    type: "website",
    siteName: "VeVuild Technologies",
    title: "VeVuild Technologies — Software, AI & Connected Mobility",
    description:
      "Intelligent software, AI, IoT and connected mobility solutions for modern businesses.",
  },
};

const EARLY_GL_SCRIPT = `(function (d) {
  d.classList.add('js');
  var p = location.pathname.replace(/\\/+$/, '') || '/';
  if (p === '/' || p === '/index.html') {
    var g = false;
    try { g = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { }
    if (g) d.classList.add('gl');
  }
})(document.documentElement);`;

const EARLY_BODY_SCRIPT = `(function(b){
  var p=location.pathname.replace(/\\/+$/,'')||'/';
  p=p.replace(/\\.html$/,'');
  if(p==='/index')p='/';
  if(p==='/'){b.className='';b.removeAttribute('data-logo');return;}
  var cls='logo-stage-page';
  if(p==='/services')cls='services-page logo-stage-page';
  b.className=cls;
  var m={'/services':'react','/products':'node','/industries':'python','/about':'sql','/careers':'mongodb','/insights':'java'};
  if(m[p])b.setAttribute('data-logo',m[p]);else b.removeAttribute('data-logo');
})(document.body);`;

export default async function RootLayout({ children }) {
  const reqHeaders = await headers();
  const nonce = reqHeaders.get("x-nonce") || undefined;

  return (
    <html
      lang="en"
      className={`${b612.variable} ${mukta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="early-gl" strategy="beforeInteractive" nonce={nonce}>
          {EARLY_GL_SCRIPT}
        </Script>
      </head>
      <body suppressHydrationWarning>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: EARLY_BODY_SCRIPT }}
        />
        <SkipLink />
        <Header />
        {children}
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
