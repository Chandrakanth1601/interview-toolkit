// src/components/ResumeAnalyzer.jsx
import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import JobRecommendations from "./JobRecommendations";

export default function ResumeAnalyzer() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const COLORS = ["#22c55e", "#ef4444"];

  const mockResponse = {
    success: true,
    meta: { filename: "resume.pdf", mime: "application/pdf" },
    contact: { email: "jane@example.com", phone: "+1 123-456-7890" },
    experienceYears: 3,
    predictedRole: "Frontend Developer",
    resumeSkills: ["React", "JavaScript", "CSS", "Tailwind"],
    jdSkills: ["React", "JavaScript", "Node.js", "SQL", "CSS"],
    matchedSkills: ["React", "JavaScript", "CSS"],
    missingSkills: ["Node.js", "SQL"],
    extraSkills: ["Tailwind"],
    coverage: 60.0,
    relevance: 75.0,
    score: 70.5,
    recommendations: [
      "Add evidence of: Node.js, SQL",
      "Include a reachable phone number",
      "Mention accessibility (ARIA, WCAG) practices",
    ],
    suggestedKeywords: ["scalable", "api", "authentication"],
    text: "Extracted resume text here...",
  };

  const handleAnalyze = async () => {
    if (!resumeFile || !jobDescription) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);

      const res = await fetch("/api/analyzer/analyze", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysis(data);
      } else {
        setAnalysis(mockResponse);
      }
    } catch (e) {
      setAnalysis(mockResponse);
    }
    setLoading(false);
  };

  const downloadPDF = () => {
    const input = document.getElementById("dashboard");
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight =
        (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("resume_analysis.pdf");
    });
  };

  const getScoreColor = (score) => {
    if (score >= 71) return "bg-green-500";
    if (score >= 41) return "bg-yellow-500";
    return "bg-red-500";
  };

  const highlightText = (text, matched, missing) => {
    let highlighted = text;
    matched.forEach((skill) => {
      const regex = new RegExp(`\\b${skill}\\b`, "gi");
      highlighted = highlighted.replace(
        regex,
        `<span class='bg-green-200 text-green-800 font-semibold px-1 rounded'>${skill}</span>`
      );
    });
    missing.forEach((skill) => {
      const regex = new RegExp(`\\b${skill}\\b`, "gi");
      highlighted = highlighted.replace(
        regex,
        `<span class='bg-red-200 text-red-800 font-semibold px-1 rounded'>${skill}</span>`
      );
    });
    return highlighted;
  };

  if (!analysis) {
    // Upload view
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-lg shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Upload Resume</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setResumeFile(e.target.files[0])}
            />
            <textarea
              className="border rounded-lg p-2 min-h-[100px]"
              placeholder="Paste Job Description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <Button onClick={handleAnalyze} disabled={loading}>
              {loading ? "Analyzing..." : "Analyze Resume"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Dashboard view
  return (
    <div id="dashboard" className="p-6 space-y-6">
      
      {/* Top Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Score */}
        <Card className="col-span-1 md:col-span-1 lg:col-span-1 shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>Resume Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <Progress
                value={analysis.score}
                className={`h-4 ${getScoreColor(analysis.score)}`}
              />
              <span className="font-semibold text-lg">
                {analysis.score.toFixed(1)}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Predicted Role */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>Predicted Role</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{analysis.predictedRole}</p>
          </CardContent>
        </Card>

        {/* Experience */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>Experience</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">
              {analysis.experienceYears} years
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Resume vs JD */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>Resume vs Job Description</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
            <div
              className="p-2 text-sm border rounded overflow-y-auto"
              dangerouslySetInnerHTML={{
                __html: highlightText(
                  analysis.text,
                  analysis.matchedSkills,
                  analysis.missingSkills
                ),
              }}
            />
            <div
              className="p-2 text-sm border rounded overflow-y-auto"
              dangerouslySetInnerHTML={{
                __html: highlightText(
                  jobDescription,
                  analysis.matchedSkills,
                  analysis.missingSkills
                ),
              }}
            />
          </CardContent>
        </Card>

        {/* Skills Analysis */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle>Skills Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {analysis.matchedSkills.map((skill) => (
                <Badge key={skill} className="bg-green-200 text-green-800">
                  {skill}
                </Badge>
              ))}
              {analysis.missingSkills.map((skill) => (
                <Badge key={skill} className="bg-red-200 text-red-800">
                  {skill}
                </Badge>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Matched", value: analysis.matchedSkills.length },
                    { name: "Missing", value: analysis.missingSkills.length },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#22c55e" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card className="shadow-md rounded-2xl">
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-1">
            {analysis.recommendations.map((rec, idx) => (
              <li key={idx}>{rec}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Jobs Section */}
      <JobRecommendations skills={[...analysis.matchedSkills, ...analysis.missingSkills]}/>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <Button onClick={downloadPDF}>Download Report</Button>
        <Button variant="outline" onClick={() => setAnalysis(null)}>Back to Home</Button>
      </div>

      {/* Debug */}
      {/*<Accordion type="single" collapsible>
        <AccordionItem value="json">
          <AccordionTrigger>Debug JSON</AccordionTrigger>
          <AccordionContent>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(analysis, null, 2)}
            </pre>
          </AccordionContent>
        </AccordionItem>
      </Accordion> */ }
    </div>
  );
}
