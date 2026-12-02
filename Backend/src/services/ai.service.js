const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
    httpOptions: {
        timeout: 60000
    }
})


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of the interviewer asking behind the question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc. ")
    })).describe("Technical Questions that can be asked in the interview along with their intentions how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of the interviewer asking behind the question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc. ")
    })).describe("Behavioral Questions that can be asked in the interview along with their intentions how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e low, medium, high"),
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preperationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The focus of the day in the preparation plan, e.g data structures, algorithms etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan"),
    })).describe("A day-wise preparation plan for the candidate in order to prepare for the interview effectively"), 
    title: z.string().describe("The title of the job for which the interview report is being generated"),
})

const responseJsonSchema = z.toJSONSchema(interviewReportSchema)
delete responseJsonSchema.$schema

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema,
        }
    })

    const report = interviewReportSchema.parse(JSON.parse(response.text))
    return report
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

        await page.setContent(htmlContent, { waitUntil: "domcontentloaded" })
        await page.evaluate(() => {
            const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
            const textNodes = []
            while (textWalker.nextNode()) {
                const node = textWalker.currentNode
                if (!node.parentElement?.closest("a, script, style, noscript")) {
                    textNodes.push(node)
                }
            }

            const linkPattern = /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:linkedin\.com|github\.com)(?:\/[^\s<>"']*)?|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/gi
            for (const textNode of textNodes) {
                const text = textNode.textContent || ""
                const matches = Array.from(text.matchAll(linkPattern))
                if (!matches.length) continue

                const fragment = document.createDocumentFragment()
                let cursor = 0
                for (const match of matches) {
                    const rawUrl = match[0]
                    const url = rawUrl.replace(/[.,;:!?)}\]]+$/, "")
                    if (!url) continue

                    const urlStart = match.index
                    const urlEnd = urlStart + url.length
                    fragment.append(document.createTextNode(text.slice(cursor, urlStart)))

                    const anchor = document.createElement("a")
                    anchor.href = url.includes("@")
                        ? `mailto:${url}`
                        : /^https?:\/\//i.test(url)
                            ? url
                            : `https://${url}`
                    anchor.textContent = url
                    anchor.style.color = "#1a5fb4"
                    anchor.style.textDecoration = "underline"
                    fragment.append(anchor)

                    cursor = urlEnd
                }

                fragment.append(document.createTextNode(text.slice(cursor)))
                textNode.replaceWith(fragment)
            }

            for (const anchor of document.querySelectorAll("a[href]")) {
                if (!/^(https?:|mailto:|tel:)/i.test(anchor.getAttribute("href") || "")) {
                    anchor.removeAttribute("href")
                    continue
                }
                anchor.style.color = "#1a5fb4"
                anchor.style.textDecoration = "underline"
            }
        })

        const pdf = await page.pdf({ format: "A4", printBackground: true })
        return Buffer.from(pdf)
    } finally {
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using Puppeteer")
    })
    const resumePdfJsonSchema = z.toJSONSchema(resumePdfSchema)
    delete resumePdfJsonSchema.$schema

    const prompt = `Create a polished, ATS-friendly professional resume for a candidate using only verified details from these sources:
                        Resume: ${resume || "Not provided"}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                         the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        Tailor the resume to the target job by identifying its important skills, tools, technologies, and role-specific phrases, then naturally incorporating the exact job-description keywords wherever the candidate's source details support them. Prioritize matching experience and skills, and make the relevant keywords easy for an ATS to find. Do not claim a skill, qualification, or experience that is not supported by the resume or self-description. Preserve the source facts and do not invent names, contact details, employers, dates, degrees, achievements, or metrics; omit anything not provided.
                        Use a conventional single-column resume structure with clear headings such as Professional Summary, Skills, Experience, Projects, and Education only when supported by the source. Keep it ATS-readable and easy to scan.
                        Preserve every provided GitHub, LinkedIn, portfolio, project, email, and website URL exactly. Render URLs as actual clickable HTML anchors with the correct href, not plain text. For a project repository/link, use the project name from the source as its visible link label; if no project name is available, label it "Project". Do not use "GitHub" as the label for a project link. Use "GitHub" only for a personal GitHub profile link. Keep LinkedIn profile labels as "LinkedIn" and make links blue and underlined.
                        Return a complete HTML document with embedded print CSS, restrained professional styling, readable typography, and consistent spacing. Do not use scripts, external stylesheets, fonts, or images.
                        The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
    `

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: resumePdfJsonSchema,
        }
    })

    const { html } = resumePdfSchema.parse(JSON.parse(response.text))
    return generatePdfFromHtml(html)
}

module.exports = { generateInterviewReport, generateResumePdf, generatePdfFromHtml }