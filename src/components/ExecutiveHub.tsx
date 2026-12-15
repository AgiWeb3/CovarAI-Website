import React from 'react';
import { AudiencePage, type AudiencePageProps } from './AudiencePage';

export function ExecutiveHub(props: AudiencePageProps & { search?: string }) {
  return <AudiencePage {...props} audience="executive" />;
}
