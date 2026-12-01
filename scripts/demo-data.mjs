// Seeds (or removes) demo data for showing Settle off.
//
//   Seed:   node --env-file=.env.local scripts/demo-data.mjs [your-profile-id ...]
//   Remove: node --env-file=.env.local scripts/demo-data.mjs --clear
//
// Every demo account uses an @demo.settle.test email, which is how --clear finds them.
// Profile ids passed as arguments get demo likes and a demo chat, so your own
// accounts have something on the Likes and Chats pages. Seeding clears old demo data first.

import { createClient } from '@supabase/supabase-js';

const DOMAIN = 'demo.settle.test';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run with --env-file=.env.local');
    process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false } });

const img = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`;
const face = (path) => `https://randomuser.me/api/portraits/${path}.jpg`;
const PHOTO = {
    kitchenWhite: img('1484154218962-a197022b5858'), livingBlue: img('1493809842364-78817add7ffb'),
    livingPlants: img('1502672260266-1c1ef2d93688'), livingNavy: img('1505691938895-1758d7feb511'),
    bedroomCream: img('1505693416388-ac5ce068fe85'), kitchenIsland: img('1507089947368-19c1da9775ae'),
    roomSunny: img('1522708323590-d24dbb6b0267'), livingLoft: img('1524758631624-e2822e304c36'),
    livingTeal: img('1554995207-c18c203602cb'), dining: img('1560185007-cde436f6a4d0'),
    livingBright: img('1560448204-e02f11c3d0e2'), armchair: img('1586023492125-27b2c045efd7'),
    kitchenClassic: img('1588854337221-4cf9fa96059c'), bedroomGrey: img('1595526114035-0d45ed16cfbf'),
    bedroomLuxe: img('1616594039964-ae9021a400a0'),
    books: img('1512820790803-83ca734da794'), desk: img('1518455027359-f3f8164ba6bd'),
    console: img('1532372320572-cda25653a26d'), leatherSofa: img('1540574163026-643ea20ade25'),
    readingBook: img('1544716278-ca5e3f4abd8c'), greenSofa: img('1555041469-a586c61ea9bc'),
    fridge: img('1571175443880-49e1d25b2bc5'), chair: img('1592078615290-033ee584e267'),
    tv: img('1593359677879-a4bb92f829d1'),
};

// Older columns (description, diet, smokes...) are what the ranking function returns,
// so each person fills both the onboarding fields and the legacy ones.
const LEGACY_DIET = { Vegetarian: 'Vegetarian', Vegan: 'Vegetarian', 'Non-vegetarian': 'Non-Vegetarian', Eggetarian: 'Flexible' };

const PEOPLE = [
    // --- Have a place (listers) ---
    { key: 'aarav', name: 'Aarav Mehta', age: 26, gender: 'Male', city: 'Mumbai', role: 'lister', face: 'men/32', occupation: 'Working Professional', work: 'Deloitte', smoking: 'Non-smoker', drinking: 'Social drinker', diet: 'Vegetarian', pets: null, rent: 18000,
      bio: '2BHK in Andheri West, five minutes from the metro. Looking for a tidy flatmate who enjoys the odd Sunday cook-off.', flat: ['livingBlue', 'kitchenWhite', 'bedroomCream'] },
    { key: 'priya', name: 'Priya Nair', age: 24, gender: 'Female', city: 'Bengaluru', role: 'lister', face: 'women/44', occupation: 'Working Professional', work: 'Swiggy', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Vegetarian', pets: 'A very calm cat called Miso', rent: 16000,
      bio: "Sunny 3BHK in Koramangala with a balcony full of plants. Looking for a flatmate who's easy-going and keeps things clean.", flat: ['livingPlants', 'kitchenClassic', 'bedroomLuxe'] },
    { key: 'rohan', name: 'Rohan Kapoor', age: 28, gender: 'Male', city: 'Delhi', role: 'lister', face: 'men/75', occupation: 'Working Professional', work: 'Zomato', smoking: 'Social smoker', drinking: 'Social drinker', diet: 'Non-vegetarian', pets: null, rent: 20000,
      bio: 'Fully furnished room in Hauz Khas. I work hybrid, play football on weekends and keep the common areas spotless.', flat: ['livingTeal', 'kitchenIsland', 'bedroomGrey'] },
    { key: 'sneha', name: 'Sneha Iyer', age: 23, gender: 'Female', city: 'Pune', role: 'lister', face: 'women/68', occupation: 'Student', work: 'Symbiosis', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Eggetarian', pets: null, rent: 11000,
      bio: 'Room free in a quiet 2BHK near Viman Nagar. Great for students: fast Wi-Fi and a cook who comes in daily.', flat: ['roomSunny', 'dining'] },
    { key: 'kabir', name: 'Kabir Singh', age: 27, gender: 'Male', city: 'Hyderabad', role: 'lister', face: 'men/46', occupation: 'Working Professional', work: 'Microsoft', smoking: 'Non-smoker', drinking: 'Social drinker', diet: 'Non-vegetarian', pets: 'Golden retriever called Bruno', rent: 17000,
      bio: 'Gachibowli 3BHK in a society with a gym and pool. Dog-friendly, obviously. Looking for someone who likes long walks.', flat: ['livingBright', 'livingLoft'] },
    { key: 'ananya', name: 'Ananya Reddy', age: 25, gender: 'Female', city: 'Mumbai', role: 'lister', face: 'women/12', occupation: 'Working Professional', work: 'HDFC Bank', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Vegan', pets: null, rent: 22000,
      bio: 'Cosy room in Bandra, a ten-minute walk from the station. I love yoga, early mornings and a peaceful home.', flat: ['livingNavy', 'armchair'] },

    // --- Looking for a place (seekers) ---
    { key: 'ishaan', name: 'Ishaan Verma', age: 22, gender: 'Male', city: 'Bengaluru', role: 'seeker', face: 'men/22', occupation: 'Working Professional', work: 'Infosys', smoking: 'Non-smoker', drinking: 'Social drinker', diet: 'Non-vegetarian', pets: null, budget: 15000,
      bio: 'Just moved to Bengaluru for my first job. Gym in the mornings, gaming at night, very easy to live with.' },
    { key: 'meera', name: 'Meera Joshi', age: 25, gender: 'Female', city: 'Mumbai', role: 'seeker', face: 'women/65', occupation: 'Working Professional', work: 'Accenture', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Vegetarian', pets: null, budget: 20000,
      bio: 'Designer by day, baker by weekend. Looking for a calm place close to the Western line.' },
    { key: 'arjun', name: 'Arjun Malhotra', age: 29, gender: 'Male', city: 'Delhi', role: 'seeker', face: 'men/52', occupation: 'Working Professional', work: 'Paytm', smoking: 'Social smoker', drinking: 'Social drinker', diet: 'Non-vegetarian', pets: null, budget: 18000,
      bio: 'Product manager, cyclist and a decent cook. Looking for a room in South Delhi from next month.' },
    { key: 'diya', name: 'Diya Shah', age: 21, gender: 'Female', city: 'Pune', role: 'seeker', face: 'women/33', occupation: 'Student', work: 'FLAME University', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Vegetarian', pets: null, budget: 12000,
      bio: 'Final-year student looking for a room near campus. Quiet, organised and big on board games.' },
    { key: 'vikram', name: 'Vikram Rao', age: 26, gender: 'Male', city: 'Hyderabad', role: 'seeker', face: 'men/86', occupation: 'Working Professional', work: 'Amazon', smoking: 'Non-smoker', drinking: 'Social drinker', diet: 'Non-vegetarian', pets: 'No pets, but I love dogs', budget: 16000,
      bio: 'Backend engineer, in the office three days a week. Cricket fan and weekend trekker.' },
    { key: 'kavya', name: 'Kavya Menon', age: 24, gender: 'Female', city: 'Bengaluru', role: 'seeker', face: 'women/90', occupation: 'Working Professional', work: 'Flipkart', smoking: 'Non-smoker', drinking: 'Non-drinker', diet: 'Vegan', pets: null, budget: 14000,
      bio: 'Marketing at Flipkart. Plant mom and morning runner, happy to split groceries and chores.' },
];

const RENTALS = [
    { owner: 'priya', title: 'Green velvet 3-seater sofa', category: 'furniture', price: 1200, city: 'Bengaluru', photos: ['greenSofa'], description: 'Comfortable 3-seater in excellent condition. Free delivery within Koramangala and HSR.' },
    { owner: 'sneha', title: 'Study desk with ergonomic chair', category: 'furniture', price: 600, city: 'Pune', photos: ['desk', 'chair'], description: 'Perfect work-from-home or study setup. Desk fits a laptop and a monitor side by side.' },
    { owner: 'aarav', title: '43" smart TV with streaming stick', category: 'electronics', price: 900, city: 'Mumbai', photos: ['tv'], description: '4K smart TV with a wall mount and remote. Netflix, Prime and YouTube ready.' },
    { owner: 'rohan', title: 'Retro mini fridge', category: 'electronics', price: 700, city: 'Delhi', photos: ['fridge'], description: 'Compact 90L fridge, ideal for a bedroom. Quiet and energy efficient.' },
    { owner: 'kabir', title: 'Business & startup book bundle (12 books)', category: 'books', price: 250, city: 'Hyderabad', photos: ['books', 'readingBook'], description: 'Zero to One, The Lean Startup, Value Proposition Design and more. Rent the whole set.' },
    { owner: 'ananya', title: 'Tan leather sofa, barely used', category: 'furniture', price: 1500, city: 'Mumbai', photos: ['leatherSofa'], description: 'Mid-century style leather sofa. Moving out, so renting it for six months or longer.' },
    { owner: 'kavya', title: 'Solid wood console table', category: 'furniture', price: 400, city: 'Bengaluru', photos: ['console'], description: 'Handmade console with a lower shelf. Great as an entryway or TV table.' },
];

const POSTS = [
    { author: 'ishaan', content: 'Moving to Bengaluru next week for my first job. Which areas are good for getting to Electronic City without paying a fortune in rent?',
      replies: [['priya', 'HSR Layout or BTM. Both have direct buses to E-City and rents are still reasonable.'], ['kavya', 'Seconding HSR! Loads of good food around too.']] },
    { author: 'meera', content: "Any tips for negotiating the security deposit in Mumbai? Ten months' rent feels really steep.",
      replies: [['aarav', 'Most landlords in the western suburbs settle for three or four months if you show a job letter.'], ['ananya', 'Also ask for a written inventory list when you move in. It saves arguments when you move out.']] },
    { author: 'kabir', content: 'Hyderabad folks: any reliable dog walkers around Gachibowli? Bruno needs more exercise than my work schedule allows.',
      replies: [['vikram', "There's a pet owners' group for Gachibowli residents. I'll message you the link."]] },
    { author: 'diya', content: 'Splitwise or a shared spreadsheet for flat expenses? What actually works for you all?',
      replies: [['sneha', 'Splitwise every time. We settle up at the end of the month.'], ['rohan', 'Shared spreadsheet plus one monthly UPI transfer. Zero drama.']] },
    { author: 'rohan', content: 'Organising a flatmates meetup in Hauz Khas this Saturday evening. Anyone from Settle in Delhi want to join?',
      replies: [['arjun', "Count me in! I'm looking for a room around there anyway."]] },
];

const ago = (hours) => new Date(Date.now() - hours * 3600_000).toISOString();

async function demoUserIds() {
    const ids = [];
    for (let page = 1; ; page++) {
        const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        ids.push(...data.users.filter(u => u.email?.endsWith(`@${DOMAIN}`)).map(u => u.id));
        if (data.users.length < 1000) return ids;
    }
}

async function must(promise, label) {
    const { data, error } = await promise;
    if (error) throw new Error(`${label}: ${error.message}`);
    return data;
}

async function clear() {
    const ids = await demoUserIds();
    if (ids.length === 0) return console.log('No demo data found.');
    const list = `(${ids.join(',')})`;
    const matches = await must(sb.from('matches').select('id').or(`user1_id.in.${list},user2_id.in.${list}`), 'find matches');
    if (matches.length) await must(sb.from('messages').delete().in('match_id', matches.map(m => m.id)), 'delete messages');
    await must(sb.from('messages').delete().in('sender_id', ids), 'delete messages');
    await must(sb.from('matches').delete().or(`user1_id.in.${list},user2_id.in.${list}`), 'delete matches');
    await must(sb.from('likes').delete().or(`liker_id.in.${list},liked_id.in.${list}`), 'delete likes');
    await must(sb.from('dismissals').delete().or(`dismisser_id.in.${list},dismissed_id.in.${list}`), 'delete dismissals');
    const posts = await must(sb.from('posts').select('id').in('author_id', ids), 'find posts');
    if (posts.length) await must(sb.from('replies').delete().in('post_id', posts.map(p => p.id)), 'delete replies');
    await must(sb.from('replies').delete().in('author_id', ids), 'delete replies');
    await must(sb.from('posts').delete().in('author_id', ids), 'delete posts');
    await must(sb.from('rentals').delete().in('owner_id', ids), 'delete rentals');
    await must(sb.from('profiles').delete().in('id', ids), 'delete profiles');
    for (const id of ids) {
        const { error } = await sb.auth.admin.deleteUser(id);
        if (error) throw new Error(`delete auth user: ${error.message}`);
    }
    console.log(`Removed ${ids.length} demo users and everything they created.`);
}

async function seed(targetIds) {
    await clear();

    // People
    const id = {};
    for (const [i, p] of PEOPLE.entries()) {
        const email = `${p.key}@${DOMAIN}`;
        const { data, error } = await sb.auth.admin.createUser({ email, email_confirm: true, user_metadata: { full_name: p.name } });
        if (error) throw new Error(`create ${email}: ${error.message}`);
        id[p.key] = data.user.id;
        const photo = face(p.face);
        await must(sb.from('profiles').upsert({
            id: data.user.id, email, name: p.name, age: p.age, gender: p.gender, city: p.city, role: p.role,
            bio: p.bio, avatar_url: photo, occupation: p.occupation, employer_college: p.work,
            smoking_habit: p.smoking, drinking_habit: p.drinking, dietary_preference: p.diet, pets_description: p.pets,
            description: p.bio, image_url: photo, status: p.occupation, organization: p.work,
            diet: LEGACY_DIET[p.diet], smokes: p.smoking !== 'Non-smoker', drinks: p.drinking !== 'Non-drinker', has_pets: !!p.pets && !p.pets.startsWith('No pets'),
            flat_image_urls: p.flat ? p.flat.map(k => PHOTO[k]) : null,
            preferences: p.role === 'seeker' ? { budget: p.budget, city: p.city } : { rent: p.rent, city: p.city },
            flags: 0, agreed_to_conduct: true, is_admin: false, is_suspended: false,
            created_at: ago(24 * (14 - i)), updated_at: ago(24 * (14 - i)),
        }), `profile ${p.name}`);
    }

    // Rentals
    await must(sb.from('rentals').insert(RENTALS.map((r, i) => ({
        owner_id: id[r.owner], title: r.title, description: r.description, category: r.category,
        price: r.price, city: r.city, image_urls: r.photos.map(k => PHOTO[k]), created_at: ago(6 * (i + 1)),
    }))), 'rentals');

    // Forum
    let replyCount = 0;
    for (const [i, post] of POSTS.entries()) {
        const at = ago(30 * (i + 1));
        const [row] = await must(sb.from('posts').insert({ author_id: id[post.author], content: post.content, created_at: at, updated_at: at }).select('id'), 'post');
        await must(sb.from('replies').insert(post.replies.map(([who, content], j) => {
            const rAt = ago(30 * (i + 1) - 2 * (j + 1));
            return { post_id: row.id, author_id: id[who], content, created_at: rAt, updated_at: rAt };
        })), 'replies');
        replyCount += post.replies.length;
    }

    // Likes and a chat for your own accounts, so Likes and Chats aren't empty.
    const admirers = [['meera', 'kabir', 'diya'], ['priya', 'vikram', 'ananya'], ['ishaan', 'sneha', 'arjun']];
    const chatWith = ['aarav', 'kavya', 'rohan'];
    let likes = 0, chats = 0;
    for (const [n, target] of targetIds.entries()) {
        const fans = admirers[n % admirers.length];
        await must(sb.from('likes').insert(fans.map((k, j) => ({ liker_id: id[k], liked_id: target, created_at: ago(5 + j * 7) }))), 'likes');
        likes += fans.length;

        const friend = PEOPLE.find(p => p.key === chatWith[n % chatWith.length]);
        await must(sb.from('likes').insert([
            { liker_id: id[friend.key], liked_id: target, created_at: ago(30) },
            { liker_id: target, liked_id: id[friend.key], created_at: ago(28) },
        ]), 'mutual likes');
        const [match] = await must(sb.from('matches').insert({ user1_id: target, user2_id: id[friend.key], created_at: ago(28) }).select('id'), 'match');
        const first = friend.name.split(' ')[0];
        await must(sb.from('messages').insert([
            { match_id: match.id, sender_id: id[friend.key], content: `Hi! ${first} here. Looks like we're a good match 🙂`, created_at: ago(27) },
            { match_id: match.id, sender_id: id[friend.key], content: friend.role === 'lister'
                ? `The room in ${friend.city} is still available. Want to come and see it this weekend?`
                : `I'm looking to move in ${friend.city} next month. Is your place still available?`, created_at: ago(26.9) },
        ]), 'messages');
        chats++;
    }

    console.log(`Seeded ${PEOPLE.length} people (${PEOPLE.filter(p => p.role === 'lister').length} with a place, ${PEOPLE.filter(p => p.role === 'seeker').length} looking), ` +
        `${RENTALS.length} rentals, ${POSTS.length} forum posts with ${replyCount} replies` +
        (targetIds.length ? `, ${likes} likes and ${chats} chats for your ${targetIds.length} account(s).` : '.'));
}

const args = process.argv.slice(2).flatMap(a => a.split(/[\s,]+/)).filter(Boolean);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bad = args.filter(a => a !== '--clear' && !UUID.test(a));
if (bad.length) {
    console.error(`Not a profile id: ${bad.join(', ')}`);
    process.exit(1);
}
if (args.includes('--clear')) await clear();
else await seed(args);
