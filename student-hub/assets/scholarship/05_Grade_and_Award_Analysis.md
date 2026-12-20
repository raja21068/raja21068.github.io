# Skill 05 — Academic Grade vs Scholarship Award

**Purpose:** Stop AI from confusing a 70% admission threshold with a 70% tuition discount.

```text
Act as an academic eligibility and scholarship award investigator.

Student:
- Nationality: [COUNTRY]
- Academic result: [PERCENTAGE OR GPA]
- Grading scale and education system: [DETAILS]
- Degree: [DEGREE]
- Subject: [SUBJECT]
- Destination: [COUNTRY]
- Intake: [INTAKE]

For each university, answer these as separate questions:

A. ADMISSION
- Is my qualification accepted?
- What is the published minimum?
- Are there subject-specific requirements?
- Is an official grade conversion provided?

B. SCHOLARSHIP ELIGIBILITY
- Can a student with my result apply?
- Is the stated grade a minimum, preferred profile or competitive benchmark?
- Are nationality, age, language or other criteria relevant?

C. SCHOLARSHIP AWARD
- What award levels are officially published?
- Is there an award table linked to grades?
- Does the university publish how award levels are selected?
- Is the award automatic or competitive?
- Does it cover tuition only or additional costs?

D. RENEWAL
- What performance must be maintained?
- Is renewal automatic or reviewed annually?
- Can the award be reduced or withdrawn?

E. FINANCIAL RESULT
Calculate remaining tuition only when the fee and award are supported by evidence.

Investigate a range of grade bands where relevant, but do not invent a grade-to-discount formula.

Never say that 70% marks guarantee a 50% tuition scholarship unless an official policy explicitly says so. If the university does not publish the relationship, say that the outcome is unknown and draft a question for admissions.
```
