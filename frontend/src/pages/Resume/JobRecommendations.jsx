import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function JobRecommendations({ skills }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!skills || skills.length === 0) return;

    const fetchJobs = async () => {
      setLoading(true);
      try {
        const query = skills.map(s => encodeURIComponent(s)).join(",");
        const res = await fetch(`http://localhost:3000/api/jobs?skills=${query}`);
        const data = await res.json();
        setJobs(data.jobs || []);
      } catch (err) {
        console.error("Error fetching jobs", err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [skills]);

  return (
    <Card className="shadow-md rounded-2xl mt-6">
      <CardHeader>
        <CardTitle>Recommended Jobs</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-gray-500">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="text-gray-500">No jobs found for your skills right now.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job, idx) => (
              <Card key={idx} className="p-4 hover:shadow-lg transition rounded-xl">
                <h3 className="font-semibold text-lg">{job.title}</h3>
                <p className="text-sm text-gray-600">{job.company}</p>
                <p className="text-sm text-gray-500">{job.location}</p>
                <Button asChild className="mt-3 w-full">
                  <a href={job.url} target="_blank" rel="noopener noreferrer">
                    Apply
                  </a>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
