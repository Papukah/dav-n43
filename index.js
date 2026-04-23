const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const URI = 'mongodb://localhost:27017/testdb';
        await mongoose.connect(URI);
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.error('❌ Connection error:', error.message);
        process.exit(1);
    }
};

const userSchema = new mongoose.Schema(
    {
        username: String,
        email: String,
    },
    {
        timestamps: true,
        strict: true,
    }
);
const User = mongoose.model('User', userSchema);

const postSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 100 },
        content: { type: String, required: true },
        views: { type: Number, default: 0, min: 0 },
        isPublished: { type: Boolean, default: false },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        tags: [{ type: String, enum: ['technology', 'lifestyle', 'coding', 'news'] }],
    },
    { timestamps: true }
);
const Post = mongoose.model('Post', postSchema);

const runOperations = async () => {
    try {
        const newUser = new User({ username: 'JohnDoe', email: 'john@example.com' });
        await newUser.save();
        console.log('Created User:', newUser);

        const newPost = new Post({
            title: 'My First Post',
            content: 'Hello World!',
            author: newUser._id,
            tags: ['technology', 'coding']
        });
        await newPost.save();
        console.log('Created Post:', newPost);

        const users = await User.find();
        console.log('All Users:', users);

        const postWithAuthor = await Post.findOne({ title: 'My First Post' }).populate('author');
        console.log('Post with populated author:', postWithAuthor);

        const updatedUser = await User.findByIdAndUpdate(
            newUser._id,
            { email: 'john.new@example.com' },
            { new: true }
        );
        console.log('Updated User:', updatedUser);

        const updatedPost = await Post.findByIdAndUpdate(
            newPost._id,
            { $inc: { views: 1 } },
            { new: true }
        );
        console.log('Updated Post views:', updatedPost);

        await Post.findByIdAndDelete(newPost._id);
        console.log('Post deleted');

        await User.findByIdAndDelete(newUser._id);
        console.log('User deleted');

    } catch (err) {
        console.error('Error during CRUD operations:', err);
    } finally {
        mongoose.connection.close();
    }
};

connectDB().then(runOperations);