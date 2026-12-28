import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'e-Gov Digital Signature — Zero-Trust PKI Lab',
  description:
    'Interactive Zero-Trust PAdES-B-LT digital signing testbench with SoftHSM2 PKCS#11, 5-zone Docker mTLS architecture, RFC 3161 TSA, OCSP Kill-Switch, and WORM Hash-Chain simulator.',
  openGraph: {
    title: 'e-Gov Digital Signature — Zero-Trust PKI Lab | An Phan',
    description:
      'Interactive PAdES-B-LT signing lab with SoftHSM2 PKCS#11, OCSP revocation, and WORM tamper detection.',
  },
};

export default function EGovLayout({ children }: { children: React.ReactNode }) {
  return children;
}
