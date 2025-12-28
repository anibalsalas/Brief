import React from 'react';
import dynamic from 'next/dynamic';

// Dynamically import the form to avoid SSR errors with useForm hooks.
const DiscoveryBriefForm = dynamic(() => import('@/components/discovery-brief/DiscoveryBriefForm'), {
  ssr: false,
});

export default function Page() {
  return <DiscoveryBriefForm />;
}