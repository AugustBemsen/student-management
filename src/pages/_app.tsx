import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  fonts: {
    heading: "'Poppins', 'Avenir Next', 'Segoe UI', sans-serif",
    body: "'Manrope', 'Avenir Next', 'Segoe UI', sans-serif",
  },
  styles: {
    global: {
      body: {
        bg: "#f6f8fc",
        color: "#0f172a",
      },
    },
  },
  components: {
    Button: {
      baseStyle: {
        borderRadius: "10px",
      },
    },
    Input: {
      defaultProps: {
        focusBorderColor: "blue.400",
      },
    },
    Select: {
      defaultProps: {
        focusBorderColor: "blue.400",
      },
    },
  },
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ChakraProvider theme={theme}>
      <Component {...pageProps} />
    </ChakraProvider>
  );
}
