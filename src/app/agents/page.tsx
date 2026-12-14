import AgentDirectory from './AgentDirectory';
import { loadPublicAgents } from '@/lib/public-agents';

export const dynamic = 'force-dynamic';

export default async function AgentsPage() {
    const agents = await loadPublicAgents();
    return <AgentDirectory publicAgents={agents} />;
}
