import { SeedDatabase } from "@/components/database/SeedDatabase";
import { CleanDatabase } from "@/components/database/CleanDatabase";

const KnowledgeBase = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Knowledge Base</h1>
      
      <div className="space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mb-4">Database Management</h2>
          <div className="space-y-8">
            <div>
              <h3 className="text-xl mb-2">Seed Database</h3>
              <p className="text-gray-600 mb-4">
                Click the button below to populate the database with sample data including:
                <ul className="list-disc ml-6 mt-2">
                  <li>1 user (neurodrop)</li>
                  <li>2 publishers</li>
                  <li>2 podcasts per publisher</li>
                  <li>6 episodes per podcast</li>
                </ul>
              </p>
              <SeedDatabase />
            </div>

            <div className="pt-4 border-t">
              <CleanDatabase />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default KnowledgeBase;