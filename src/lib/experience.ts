export interface ExperienceEntry {
	organizationName: string;
	timeframe: string;
	websiteUrl: string;
	title: string;
	listItems: string[];
}

export const jobItems: ExperienceEntry[] = [
	{
		organizationName: "Ascendum",
		timeframe: "May 2018 — Present",
		websiteUrl: "https://ascendum.com",
		title: "Full Stack Engineer",
		listItems: [
			"Write performant and maintainable code for multiple internal products and a diverse set of clients.",
			"Work with a variety of technologies and content management systems including, but not limited to, React, Angular, TypeScript, JavaScript, Prismic, and Fastify.",
			"Daily communication with teams of engineers, designers, product owners, and clients.",
			"Provide mentoring to new software engineers.",
		],
	},
	{
		organizationName: "Hoperator",
		timeframe: "June 2017 — May 2018",
		websiteUrl: "https://hoperator.com",
		title: "Full Stack Engineer",
		listItems: [
			"Developed live chat and messaging software for hotels and hostels.",
			"Object-oriented and MVC design patterns with JavaScript.",
			"Developed RESTful backend services in NodeJS and Express.",
			"Built a scalable realtime chat platform leveraging Socket.IO.",
		],
	},
];

export const educationDetails: ExperienceEntry = {
	organizationName: "Lindenwood University",
	timeframe: "Class of 2017",
	websiteUrl: "https://lindenwood.edu",
	title: "Computer Science",
	listItems: [
		"GPA: 3.6",
		"Awards / Achievements: Deans List",
		"Coursework included Assembly Language Programming, Database Systems, Data Structures and Algorithms, Computer Architecture, Algorithms in Compiler Construction, and UI Design.",
	],
};
