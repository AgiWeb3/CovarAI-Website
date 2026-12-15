import React from 'react';
import { AudiencePage, type AudiencePageProps } from './AudiencePage';

export function DeveloperHub(props: AudiencePageProps & { search?: string }) {
  return <AudiencePage {...props} audience="developer" />;
}
