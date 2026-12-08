import ExperiencePage from '../../../components/site/ExperiencePage';
import routes from '../../../content/routes.json';
export function generateStaticParams(){return Object.keys(routes).filter(path=>path.startsWith('/stories/')).map(path=>({slug:path.split('/').pop()}));}
export default async function Page({params}){const {slug}=await params;return <ExperiencePage pathname={`/stories/${slug}`}/>;}
