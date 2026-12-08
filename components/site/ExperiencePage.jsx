import {notFound} from 'next/navigation';
import pages from '../../content/page-components';
import routes from '../../content/routes.json';
import {getSiteConfig} from '../../lib/site-config';
import SiteExperience from './SiteExperience';

export default function ExperiencePage({pathname}) {
  const route=routes[pathname];
  if(!route)notFound();
  const Content=pages[route.name];
  return <SiteExperience route={route} config={getSiteConfig()}><Content config={getSiteConfig()}/></SiteExperience>;
}
