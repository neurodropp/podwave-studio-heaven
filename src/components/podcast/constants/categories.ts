const PODCAST_CATEGORIES = {
  "Arts": ["Books", "Design", "Fashion & Beauty", "Food", "Performing Arts", "Visual Arts"],
  "Business": ["Careers", "Entrepreneurship", "Investing", "Management", "Marketing", "Nonprofit"],
  "Comedy": ["Comedy Interviews", "Improv", "Stand-Up"],
  "Education": ["Courses", "How To", "Language Learning", "Self-Improvement"],
  "Fiction": ["Comedy Fiction", "Drama", "Science Fiction"],
  "Government": ["Local", "National", "Non-Profit", "Regional"],
  "History": ["Ancient", "Medieval", "Modern"],
  "Health & Fitness": ["Alternative Health", "Fitness", "Medicine", "Mental Health", "Nutrition", "Sexuality"],
  "Kids & Family": ["Education for Kids", "Parenting", "Pets & Animals", "Stories for Kids"],
  "Leisure": ["Animation & Manga", "Automotive", "Aviation", "Crafts", "Games", "Hobbies", "Home & Garden", "Video Games"],
  "Music": ["Music Commentary", "Music History", "Music Interviews"],
  "News": ["Business News", "Daily News", "Entertainment News", "News Commentary", "Politics", "Sports News", "Tech News"],
  "Religion & Spirituality": ["Buddhism", "Christianity", "Hinduism", "Islam", "Judaism", "Religion", "Spirituality"],
  "Science": ["Astronomy", "Chemistry", "Earth Sciences", "Life Sciences", "Mathematics", "Natural Sciences", "Nature", "Physics", "Social Sciences"],
  "Society & Culture": ["Documentary", "Personal Journals", "Philosophy", "Places & Travel", "Relationships"],
  "Sports": ["Baseball", "Basketball", "Cricket", "Fantasy Sports", "Football", "Golf", "Hockey", "Rugby", "Running", "Soccer", "Swimming", "Tennis", "Volleyball", "Wrestling"],
  "Technology": ["Tech News", "Podcasting", "Software How-To"],
  "True Crime": ["Stories", "Analysis", "Documentary"],
  "TV & Film": ["After Shows", "Film History", "Film Interviews", "Film Reviews", "TV Reviews"]
};

export const categories = Object.entries(PODCAST_CATEGORIES).map(([category]) => ({
  label: category,
  value: category.toLowerCase(),
}));

export { PODCAST_CATEGORIES };