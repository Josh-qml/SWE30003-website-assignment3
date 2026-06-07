import { eq } from "drizzle-orm";
import { db, saveDb } from "./db/index.js";
import {
	books,
	categories,
	users,
	orders,
	orderItems,
	shipments,
} from "./db/schema.js";

const CATEGORIES = [
	"Fiction",
	"Science Fiction",
	"Fantasy",
	"Mystery",
	"Romance",
	"Classic",
	"Non-Fiction",
	"Horror",
	"Philosophy",
	"Adventure",
];

const BOOKS: {
	title: string;
	author: string;
	price: number;
	description: string;
	categoryIndex: number;
	stock: number;
	isbn: string;
}[] = [
	{
		title: "The Great Gatsby",
		author: "F. Scott Fitzgerald",
		price: 12.99,
		description:
			"Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway's interactions with mysterious millionaire Jay Gatsby and Gatsby's obsession to reunite with his former lover, Daisy Buchanan.",
		categoryIndex: 5,
		stock: 15,
		isbn: "9780743273565",
	},
	{
		title: "To Kill a Mockingbird",
		author: "Harper Lee",
		price: 14.99,
		description:
			"The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. Through the young eyes of Scout and Jem Finch, Harper Lee explores with exuberant humor the irrationality of adult attitudes to race and class.",
		categoryIndex: 5,
		stock: 9,
		isbn: "9780061120084",
	},
	{
		title: "1984",
		author: "George Orwell",
		price: 11.99,
		description:
			"Among the most terrifying novels ever written, 1984 is a startling and haunting exploration of totalitarianism, surveillance, and the manipulation of truth.",
		categoryIndex: 1,
		stock: 22,
		isbn: "9780451524935",
	},
	{
		title: "Dune",
		author: "Frank Herbert",
		price: 17.99,
		description:
			"Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the spice melange.",
		categoryIndex: 1,
		stock: 7,
		isbn: "9780441172719",
	},
	{
		title: "Pride and Prejudice",
		author: "Jane Austen",
		price: 9.99,
		description:
			"Since its immediate success in 1813, Pride and Prejudice has remained one of the most popular novels in the English language. It portrays life in the genteel rural society of the day.",
		categoryIndex: 4,
		stock: 18,
		isbn: "9780141439518",
	},
	{
		title: "The Hobbit",
		author: "J.R.R. Tolkien",
		price: 15.99,
		description:
			"Bilbo Baggins is a hobbit who enjoys a comfortable, unambitious life, rarely traveling farther than the pantry of his hobbit-hole in Bag End. But his contentment is disturbed when the wizard Gandalf arrives with a company of dwarves.",
		categoryIndex: 2,
		stock: 13,
		isbn: "9780547928227",
	},
	{
		title: "Brave New World",
		author: "Aldous Huxley",
		price: 13.99,
		description:
			"A towering classic of dystopian fiction, Brave New World paints a chilling picture of a future where humans are genetically engineered and conditioned into a rigid social hierarchy.",
		categoryIndex: 1,
		stock: 11,
		isbn: "9780060850524",
	},
	{
		title: "The Catcher in the Rye",
		author: "J.D. Salinger",
		price: 10.99,
		description:
			"The hero-narrator of The Catcher in the Rye is an ancient child of sixteen, a native New Yorker named Holden Caulfield. Through circumstances that tend to preclude adult life, Holden moves through the city encountering loss and longing.",
		categoryIndex: 5,
		stock: 0,
		isbn: "9780316769488",
	},
	{
		title: "Fahrenheit 451",
		author: "Ray Bradbury",
		price: 11.99,
		description:
			"In a future society where books are forbidden, fireman Guy Montag's job is to burn them. But when he begins to read the books he's supposed to destroy, Montag begins to question everything.",
		categoryIndex: 1,
		stock: 14,
		isbn: "9781451673319",
	},
	{
		title: "The Lord of the Rings",
		author: "J.R.R. Tolkien",
		price: 22.99,
		description:
			"The epic continuation of The Hobbit, following Frodo Baggins and the Fellowship as they journey to destroy the One Ring and save Middle-earth from the Dark Lord Sauron.",
		categoryIndex: 2,
		stock: 8,
		isbn: "9780618640157",
	},
	{
		title: "Gone Girl",
		author: "Gillian Flynn",
		price: 13.99,
		description:
			"On a warm summer morning in North Carthage, Missouri, it is Nick and Amy Dunne's fifth wedding anniversary. Amy has disappeared under suspicious circumstances, and all evidence points to Nick.",
		categoryIndex: 3,
		stock: 6,
		isbn: "9780307588371",
	},
	{
		title: "The Girl with the Dragon Tattoo",
		author: "Stieg Larsson",
		price: 14.99,
		description:
			"Journalist Mikael Blomkvist and hacker Lisbeth Salander investigate a decades-old disappearance, uncovering a dark history of violence and corruption in a wealthy Swedish family.",
		categoryIndex: 3,
		stock: 10,
		isbn: "9780307454546",
	},
	{
		title: "The Hitchhiker's Guide to the Galaxy",
		author: "Douglas Adams",
		price: 10.99,
		description:
			"Seconds before Earth is demolished to make way for a galactic freeway, Arthur Dent is plucked off the planet by his friend Ford Prefect, a researcher for the revised edition of The Hitchhiker's Guide to the Galaxy.",
		categoryIndex: 1,
		stock: 19,
		isbn: "9780345391803",
	},
	{
		title: "Ender's Game",
		author: "Orson Scott Card",
		price: 12.99,
		description:
			"In order to develop a secure defense against a hostile alien race's next attack, government agencies breed child geniuses and train them as soldiers. Andrew 'Ender' Wiggin is one of these children.",
		categoryIndex: 1,
		stock: 16,
		isbn: "9780812550702",
	},
	{
		title: "The Shining",
		author: "Stephen King",
		price: 12.99,
		description:
			"Jack Torrance takes a job as the winter caretaker of the isolated Overlook Hotel in the Colorado Rockies, moving there with his wife and young son Danny, who possesses a unique psychic gift called 'the shining'.",
		categoryIndex: 7,
		stock: 5,
		isbn: "9780307743657",
	},
	{
		title: "It",
		author: "Stephen King",
		price: 16.99,
		description:
			"In the small town of Derry, Maine, seven children come together to battle an ancient, shape-shifting evil that lurks beneath the town, preying on children and feeding on their fears.",
		categoryIndex: 7,
		stock: 4,
		isbn: "9781501142970",
	},
	{
		title: "Jane Eyre",
		author: "Charlotte Brontë",
		price: 9.99,
		description:
			"A novel of intense power and intrigue, Jane Eyre has dazzled generations of readers with its depiction of a woman's quest for freedom. Having grown up an orphan in the home of a cruel aunt, Jane takes a job as a governess.",
		categoryIndex: 4,
		stock: 12,
		isbn: "9780141441146",
	},
	{
		title: "Outlander",
		author: "Diana Gabaldon",
		price: 14.99,
		description:
			"Claire Randall, a former British combat nurse, is mysteriously swept back in time to eighteenth-century Scotland, where she becomes involved in the Jacobite risings and finds love with Jamie Fraser.",
		categoryIndex: 4,
		stock: 3,
		isbn: "9780440212560",
	},
	{
		title: "Harry Potter and the Sorcerer's Stone",
		author: "J.K. Rowling",
		price: 11.99,
		description:
			"Harry Potter's life changes forever on his eleventh birthday when he learns he is a wizard and is invited to attend Hogwarts School of Witchcraft and Wizardry, discovering a world of magic he never knew existed.",
		categoryIndex: 2,
		stock: 25,
		isbn: "9780590353427",
	},
	{
		title: "A Game of Thrones",
		author: "George R.R. Martin",
		price: 15.99,
		description:
			"In a land where summers span decades and winters last a lifetime, the game of thrones is played for the fate of the Seven Kingdoms, where families scheme and betray for power.",
		categoryIndex: 2,
		stock: 9,
		isbn: "9780553593716",
	},
	{
		title: "The Name of the Wind",
		author: "Patrick Rothfuss",
		price: 13.99,
		description:
			"Told in Kvothe's own voice, this is the tale of the magically gifted young man who grows to be the most notorious wizard his world has ever seen, from his childhood in a troupe of traveling players.",
		categoryIndex: 2,
		stock: 7,
		isbn: "9780756404741",
	},
	{
		title: "Sapiens",
		author: "Yuval Noah Harari",
		price: 16.99,
		description:
			"A groundbreaking narrative of humanity's creation and evolution that explores how biology and history have defined us and enhanced our understanding of what it means to be human.",
		categoryIndex: 6,
		stock: 20,
		isbn: "9780062316097",
	},
	{
		title: "Educated",
		author: "Tara Westover",
		price: 14.99,
		description:
			"Born to survivalists in the mountains of Idaho, Tara Westover was seventeen the first time she set foot in a classroom. Her quest for knowledge transformed her, taking her over oceans and continents.",
		categoryIndex: 6,
		stock: 11,
		isbn: "9780399590504",
	},
	{
		title: "The Alchemist",
		author: "Paulo Coelho",
		price: 10.99,
		description:
			"Paulo Coelho's masterpiece tells the mystical story of Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure as extravagant as any ever found.",
		categoryIndex: 9,
		stock: 17,
		isbn: "9780062315007",
	},
	{
		title: "Meditations",
		author: "Marcus Aurelius",
		price: 8.99,
		description:
			"Written in Greek by an intellectual Roman emperor without any intention of publication, the Meditations of Marcus Aurelius offer a remarkable series of challenging spiritual reflections and exercises.",
		categoryIndex: 8,
		stock: 14,
		isbn: "9780140449334",
	},
	{
		title: "The Republic",
		author: "Plato",
		price: 9.99,
		description:
			"Presented in the form of a dialogue between Socrates and three different interlocutors, The Republic is an inquiry into the notion of a perfect community and the ideal individual within it.",
		categoryIndex: 8,
		stock: 8,
		isbn: "9780140455113",
	},
	{
		title: "Neuromancer",
		author: "William Gibson",
		price: 11.99,
		description:
			"The sky above the port was the color of television, tuned to a dead channel. Case was the sharpest data-thief in the matrix—until he crossed the wrong people and they crippled his nervous system.",
		categoryIndex: 1,
		stock: 6,
		isbn: "9780441569595",
	},
	{
		title: "The Martian",
		author: "Andy Weir",
		price: 12.99,
		description:
			"Six days ago, astronaut Mark Watney became one of the first people to walk on Mars. Now, he's sure he'll be the first person to die there. After a dust storm nearly kills him, his crew evacuates, thinking him dead.",
		categoryIndex: 1,
		stock: 15,
		isbn: "9780553418026",
	},
	{
		title: "The Da Vinci Code",
		author: "Dan Brown",
		price: 12.99,
		description:
			"While in Paris on business, Harvard symbologist Robert Langdon receives an urgent late-night phone call from the Paris police. The curator of the Louvre has been murdered inside the museum.",
		categoryIndex: 3,
		stock: 10,
		isbn: "9780307474278",
	},
	{
		title: "The Silent Patient",
		author: "Alex Michaelides",
		price: 13.99,
		description:
			"Alicia Berenson's life is seemingly perfect until one evening her husband draws a series of self-portraits and then shoots himself in the head. Alicia never speaks another word, becoming the silent patient.",
		categoryIndex: 3,
		stock: 8,
		isbn: "9781250301697",
	},
	{
		title: "One Hundred Years of Solitude",
		author: "Gabriel García Márquez",
		price: 13.99,
		description:
			"The brilliant, bestselling, landmark novel that tells the story of the Buendía family and the mythical town of Macondo through seven generations of their loves, wars, and obsessions.",
		categoryIndex: 0,
		stock: 7,
		isbn: "9780060883287",
	},
	{
		title: "The Road",
		author: "Cormac McCarthy",
		price: 12.99,
		description:
			"A father and his young son walk alone through burned America, heading slowly for the coast. Nothing moves in the ravaged landscape save the ash on the wind. A post-apocalyptic masterpiece.",
		categoryIndex: 0,
		stock: 11,
		isbn: "9780307387899",
	},
	{
		title: "Beloved",
		author: "Toni Morrison",
		price: 13.99,
		description:
			"Sethe, an escaped slave living in post-Civil War Ohio, is haunted by the ghost of her baby daughter, whose name is engraved on her tombstone as Beloved. A searing portrait of slavery's legacy.",
		categoryIndex: 5,
		stock: 5,
		isbn: "0140283404",
	},
	{
		title: "Thinking, Fast and Slow",
		author: "Daniel Kahneman",
		price: 15.99,
		description:
			"Nobel Prize winner Daniel Kahneman takes us on a groundbreaking tour of the mind and explains the two systems that drive the way we think—fast, intuitive thinking and slow, deliberate thinking.",
		categoryIndex: 6,
		stock: 9,
		isbn: "9780374533557",
	},
	{
		title: "Atomic Habits",
		author: "James Clear",
		price: 14.99,
		description:
			"No matter your goals, Atomic Habits offers a proven framework for improving every day. James Clear reveals practical strategies that will teach you how to form good habits and break bad ones.",
		categoryIndex: 6,
		stock: 22,
		isbn: "9780735211292",
	},
	{
		title: "The Stranger",
		author: "Albert Camus",
		price: 9.99,
		description:
			"Through the story of an ordinary man unwittingly drawn into a senseless murder on an Algerian beach, Camus explored what he termed 'the nakedness of man faced with the absurd.'",
		categoryIndex: 8,
		stock: 13,
		isbn: "9780679720201",
	},
	{
		title: "Treasure Island",
		author: "Robert Louis Stevenson",
		price: 7.99,
		description:
			"The quintessential adventure story, following young Jim Hawkins as he sets sail on the Hispaniola in search of buried treasure, encountering pirates, mutiny, and the unforgettable Long John Silver.",
		categoryIndex: 9,
		stock: 16,
		isbn: "9780141321004",
	},
	{
		title: "The Count of Monte Cristo",
		author: "Alexandre Dumas",
		price: 11.99,
		description:
			"Thrown in prison for a crime he did not commit, Edmond Dantès learns of a hoard of treasure on the island of Monte Cristo and becomes determined to escape and use it to exact revenge on those who betrayed him.",
		categoryIndex: 9,
		stock: 10,
		isbn: "9780140449266",
	},
	{
		title: "Rebecca",
		author: "Daphne du Maurier",
		price: 12.99,
		description:
			"Last night I dreamt I went to Manderley again. So begins this classic tale of a young bride who discovers that her husband's first wife, the mysterious Rebecca, still haunts the estate of Manderley.",
		categoryIndex: 3,
		stock: 6,
		isbn: "9780380730407",
	},
	{
		title: "The Handmaid's Tale",
		author: "Margaret Atwood",
		price: 13.99,
		description:
			"In the Republic of Gilead, formerly the United States, far-right ideals have taken hold. Offred is a Handmaid in the Commander's household, one of the caste of women forced into sexual servitude.",
		categoryIndex: 1,
		stock: 12,
		isbn: "9780385490818",
	},
	{
		title: "Wuthering Heights",
		author: "Emily Brontë",
		price: 8.99,
		description:
			"The passionate and tragic story of Catherine Earnshaw and Heathcliff, set against the dark landscape of the Yorkshire moors, in a narrative that encompasses passion, revenge, and the supernatural.",
		categoryIndex: 4,
		stock: 9,
		isbn: "9780141023540",
	},
	{
		title: "Project Hail Mary",
		author: "Andy Weir",
		price: 15.99,
		description:
			"Ryland Grace is the sole survivor on a desperate, last-chance mission. All he knows is that he's been asleep for a very long time and he's just been awakened to find himself millions of miles from home.",
		categoryIndex: 1,
		stock: 14,
		isbn: "9780593135204",
	},
	{
		title: "The Great Hunt",
		author: "Robert Jordan",
		price: 13.99,
		description:
			"The Wheel of Time turns and Ages come and go, leaving memories that become legend. For centuries, gleemen have told the tales of The Great Hunt of the Horn. Now the Horn itself is found.",
		categoryIndex: 2,
		stock: 8,
		isbn: "9780812511819",
	},
	{
		title: "Blood Meridian",
		author: "Cormac McCarthy",
		price: 12.99,
		description:
			"Based on real events, Blood Meridian follows the kid through a nightmarish world of scalp hunters, Indian killers, and the terrifying Judge Holden, in a hallucinatory vision of the American West.",
		categoryIndex: 0,
		stock: 4,
		isbn: "9780679728757",
	},
];

const ADMIN_USER = {
	name: "Admin",
	email: "admin@bookstore.com",
	passwordHash: "admin123",
	role: "admin" as const,
	address: "123 Admin St, Springfield, IL 62701",
};

const CUSTOMER_USERS = [
	{
		name: "Alice Johnson",
		email: "alice@example.com",
		passwordHash: "password1",
		role: "customer" as const,
		address: "456 Oak Ave, Portland, OR 97201",
	},
	{
		name: "Bob Smith",
		email: "bob@example.com",
		passwordHash: "password2",
		role: "customer" as const,
		address: "789 Elm St, Austin, TX 78701",
	},
	{
		name: "Carol Davis",
		email: "carol@example.com",
		passwordHash: "password3",
		role: "customer" as const,
		address: "321 Pine Rd, Denver, CO 80201",
	},
	{
		name: "Dan Wilson",
		email: "dan@example.com",
		passwordHash: "password4",
		role: "customer" as const,
		address: "654 Maple Dr, Seattle, WA 98101",
	},
	{
		name: "Eve Martinez",
		email: "eve@example.com",
		passwordHash: "password5",
		role: "customer" as const,
		address: "987 Cedar Ln, Miami, FL 33101",
	},
	{
		name: "Eamon Heffernan",
		email: "dev@example.com",
		passwordHash: "testPassword",
		role: "admin" as const,
		address: "123 Dev Lane, Dublin, IE",
	},
];

function seed() {
	console.log("Clearing existing data...");
	db.delete(shipments).run();
	db.delete(orderItems).run();
	db.delete(orders).run();
	db.delete(books).run();
	db.delete(categories).run();

	console.log("Seeding categories...");
	const categoryRows = CATEGORIES.map((name) =>
		db.insert(categories).values({ name }).returning().get(),
	);

	console.log("Seeding books...");
	for (const book of BOOKS) {
		db.insert(books)
			.values({
				title: book.title,
				author: book.author,
				price: book.price,
				description: book.description,
				categoryId: categoryRows[book.categoryIndex]?.id,
				stock: book.stock,
				isbn: book.isbn,
			})
			.run();
	}

	console.log("Seeding users...");
	db.insert(users).values(ADMIN_USER).run();
	for (const customer of CUSTOMER_USERS) {
		db.insert(users).values(customer).run();
	}

	console.log("Creating sample orders for realistic sales data...");
	const allBooks = db.select().from(books).all();
	const allCustomers = db
		.select()
		.from(users)
		.where(eq(users.role, "customer"))
		.all();

	for (let i = 0; i < 15; i++) {
		const customer = allCustomers[i % allCustomers.length]!;
		const daysAgo = Math.floor(Math.random() * 30);
		const orderDate = new Date();
		orderDate.setDate(orderDate.getDate() - daysAgo);

		const numItems = Math.floor(Math.random() * 3) + 1;
		const chosenBooks: typeof allBooks = [];
		for (let j = 0; j < numItems; j++) {
			let candidate: (typeof allBooks)[0];
			do {
				candidate = allBooks[Math.floor(Math.random() * allBooks.length)]!;
			} while (chosenBooks.some((b) => b.id === candidate.id));
			chosenBooks.push(candidate);
		}

		const statuses: Array<"pending" | "paid" | "shipped"> = [
			"pending",
			"paid",
			"shipped",
		];
		const status = statuses[Math.min(Math.floor(i / 5), 2)];

		const orderResult = db
			.insert(orders)
			.values({
				customerId: customer.id,
				status,
				total: 0,
				address: customer.address ?? customer.email,
				createdAt: orderDate.toISOString(),
			})
			.returning()
			.get();

		let total = 0;
		for (const book of chosenBooks) {
			const qty = Math.floor(Math.random() * 2) + 1;
			db.insert(orderItems)
				.values({
					orderId: orderResult.id,
					bookId: book.id,
					title: book.title,
					author: book.author,
					price: book.price,
					quantity: qty,
				})
				.run();
			total += book.price * qty;

			const currentStock = db
				.select({ stock: books.stock })
				.from(books)
				.where(eq(books.id, book.id))
				.get()!;
			db.update(books)
				.set({ stock: Math.max(0, currentStock.stock - qty) })
				.where(eq(books.id, book.id))
				.run();
		}

		db.update(orders)
			.set({ total: Math.round(total * 100) / 100 })
			.where(eq(orders.id, orderResult.id))
			.run();

		if (status === "shipped") {
			db.insert(shipments)
				.values({
					orderId: orderResult.id,
					status: "delivered",
				})
				.run();
		}
	}

	saveDb();
	console.log("Seed complete!");
	console.log(`  ${CATEGORIES.length} categories`);
	console.log(`  ${BOOKS.length} books`);
	console.log(
		`  ${1 + CUSTOMER_USERS.length} users (1 admin + ${CUSTOMER_USERS.length} customers)`,
	);
	console.log(`  15 sample orders`);
}

seed();
