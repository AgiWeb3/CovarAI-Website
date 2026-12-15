import React from 'react';
import { AudiencePage, type AudiencePageProps } from './AudiencePage';

export function SecurityHub(props: AudiencePageProps & { search?: string }) {
  return <AudiencePage {...props} audience="security" />;
}
