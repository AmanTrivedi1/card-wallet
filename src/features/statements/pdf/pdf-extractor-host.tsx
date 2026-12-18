import type { RefCallback } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import type { ShouldStartLoadRequest } from "react-native-webview/lib/WebViewTypes";
import { PDF_HOST_ORIGIN } from "@/features/statements/statements.constants";
import { PDF_HOST_HTML } from "./pdf-host.generated";

// The library types WebView<undefined> props as never; any object type argument keeps them intact.
export type PdfHostWebView = WebView<object>;

export type PdfExtractorHostProps = {
  ref: RefCallback<PdfHostWebView>;
  onMessage: (raw: string) => void;
  onHostLost: () => void;
};

// Module constants: a new source object on re-render could reload the page mid-read.
const HOST_SOURCE = { html: PDF_HOST_HTML, baseUrl: `${PDF_HOST_ORIGIN}/` };
// Every URL goes to allowOnlyHostPage; non-whitelisted URLs would otherwise open in another app.
const ALL_ORIGINS = ["*"];

const allowOnlyHostPage = ({ url }: ShouldStartLoadRequest) =>
  url === "about:blank" || url.startsWith(PDF_HOST_ORIGIN);

/** Invisible WebView that runs pdf.js offline. It cannot navigate, store data or open windows. */
export function PdfExtractorHost({ ref, onMessage, onHostLost }: PdfExtractorHostProps) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute size-px opacity-0"
    >
      <WebView
        ref={ref}
        source={HOST_SOURCE}
        originWhitelist={ALL_ORIGINS}
        onShouldStartLoadWithRequest={allowOnlyHostPage}
        onMessage={(event) => onMessage(event.nativeEvent.data)}
        onRenderProcessGone={onHostLost}
        onContentProcessDidTerminate={onHostLost}
        javaScriptEnabled
        domStorageEnabled={false}
        cacheEnabled={false}
        incognito
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        thirdPartyCookiesEnabled={false}
        sharedCookiesEnabled={false}
      />
    </View>
  );
}
