const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
    httpOptions: {
        timeout: 60000,
        retryOptions: {
            attempts: 3,
            initialDelay: 1,
            maxDelay: 5
        }
    }
})

function createInterviewReportSchema(technicalQuestionCount, behavioralQuestionCount, preparationDayCount) {
    const questionSchema = z.object({
        question: z.string().describe("The technical or behavioral interview question."),
        intention: z.string().describe("The intention behind the question."),
        answer: z.string().describe("Guidance for answering the question.")
    })

    return z.object({
        matchScore: z.number().min(0).max(100).describe("How well the candidate's profile matches the job description."),
        technicalQuestions: z.array(questionSchema).length(technicalQuestionCount),
        behavioralQuestions: z.array(questionSchema).length(behavioralQuestionCount),
        skillGaps: z.array(z.object({
            skill: z.string(),
            severity: z.enum([ "low", "medium", "high" ])
        })).min(1),
        preperationPlan: z.array(z.object({
            day: z.number(),
            focus: z.string(),
            tasks: z.array(z.string())
        })).length(preparationDayCount),
        title: z.string()
    })
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const technicalQuestionCount = 5 + Math.floor(Math.random() * 4)
    const behavioralQuestionCount = 3 + Math.floor(Math.random() * 3)
    const preparationDayCount = 7 + Math.floor(Math.random() * 8)
    const interviewReportSchema = createInterviewReportSchema(
        technicalQuestionCount,
        behavioralQuestionCount,
        preparationDayCount
    )
    const responseJsonSchema = z.toJSONSchema(interviewReportSchema)
    delete responseJsonSchema.$schema

    const prompt = `Generate a complete interview-preparation report using the candidate information below.
Return exactly ${technicalQuestionCount} technical question objects and exactly ${behavioralQuestionCount} behavioral question objects. Every question object must contain question, intention, and answer.
Return at least one skill gap with severity low, medium, or high.
Return exactly ${preparationDayCount} preparation plan entries in the preperationPlan field. Number days consecutively from 1. Each entry must contain day, focus, and a tasks array of strings.
Tailor the report to the supplied information. Do not invent candidate experience.

Resume:
${resume}

Self-description:
${selfDescription}

Job description:
${jobDescription}
`

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema
        }
    })

    if (!response.text) {
        throw new Error("The AI service returned an empty interview report.")
    }

    return interviewReportSchema.parse(JSON.parse(response.text))
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    try {
        const page = await browser.newPage()
        await page.setJavaScriptEnabled(false)
        await page.setRequestInterception(true)
        page.on("request", request => {
            if (request.url().startsWith("data:")) {
                request.continue()
            } else {
                request.abort()
            }
        })

        await page.setContent(htmlContent, { waitUntil: "networkidle0" })
        await page.emulateMediaType("screen")
        await page.evaluateHandle("document.fonts.ready")

        return await page.pdf({
            format: "A4",
            printBackground: true,
            preferCSSPageSize: true,
            scale: 1,
            margin: {
                top: "5mm",
                bottom: "5mm",
                left: "10mm",
                right: "10mm"
            }
        })
    } finally {
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const resumePdfSchema = z.object({
        html: z.string().describe("A complete HTML document for the generated resume.")
    })
    const resumePdfJsonSchema = z.toJSONSchema(resumePdfSchema)
    delete resumePdfJsonSchema.$schema

    const prompt = `
Generate a resume PDF in HTML format using the candidate information below.
The resume should be well-structured, visually appealing, and suitable for professional use.
Include sections for personal information, skills, experience, education, and any other relevant details.
Use the provided self-description to highlight the candidate's strengths and unique qualities.
Do not include any personal contact information or sensitive data.
Resume:
${resume}
Self-description:
${selfDescription}
Job description:
${jobDescription}
the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: resumePdfJsonSchema
        }
    })

    if (!response.text) {
        throw new Error("The AI service returned an empty resume.")
    }

    const { html } = resumePdfSchema.parse(JSON.parse(response.text))
    return generatePdfFromHtml(html)
}

module.exports = { generateInterviewReport, generateResumePdf, generatePdfFromHtml }
