process.env.NODE_ENV = 'test';
let baseURL = "http://localhost:8000";
let server = require("../server");

let chai = require('chai');
let chaiHttp = require('chai-http');
chai.use(chaiHttp);

let mongoose = require("mongoose");
let User = mongoose.model("User");
let Exercise = mongoose.model("Exercise");
let Category = mongoose.model("Category");
let Workout = mongoose.model("Workout");
let Program = mongoose.model("Program");
let Participant = mongoose.model("Participant");

let token;
let tokenTrainee;
let exerciseId;
let categoryId;
let workoutId;
let programId;
let participantId;
let uniqueCode;
let traineeId;
let trainerId;

describe("=========== Users ===========", () => {

    describe("Remove Test User initially if existed", () => {

        it("It should remove test user on init", (done) => {

            User.deleteOne({ email: "test@test.com" }, function (err, newUser) {
                if (!err) {
                    done();
                }
            })
        });
    })

    describe("/POST Signup", () => {
        let user = {
            username: "Test1",
            email: "test@test.com",
            password: "CHmod512",
            address: "123 Test St",
            phone: "1234567890",
            role: "trainer"
        };

        it('Test Signup API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/user/signup-trainer')
                .send(user)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('username');
                    chai.expect(res.body.data).to.be.have.property('email').to.equal("test@test.com");
                    chai.expect(res.body.data).to.be.have.property('address')
                    chai.expect(res.body.data).to.be.have.property('phone')
                    chai.expect(res.body.data).to.be.have.property('token');
                    chai.expect(res.body.data).to.be.have.property('role').to.equal("trainer");
                    chai.expect(res.body.data).to.be.have.property('isVerified').to.be.false;
                    chai.expect(res.body.data).to.not.have.property('password');
                    chai.expect(res.body.data).to.have.property('verificationToken');
                    trainerId = res.body.data._id
                    done();
                });
        });
    });

    describe("Remove Test User initially if existed", () => {

        it("It should remove test user on init", (done) => {

            User.deleteOne({ email: "testtrainee@test.com" }, function (err, newUser) {
                if (!err) {
                    done();
                }
            })
        });
    })

    describe("/POST Signup", () => {
        let user = {
            username: "Test2",
            email: "testtrainee@test.com",
            password: "CHmod512",
            address: "123 Test St",
            phone: "1234567890",
            role: "trainee"
        };

        it('Test Signup API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/user/signup-trainee')
                .send(user)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('username');
                    chai.expect(res.body.data).to.be.have.property('email').to.equal("testtrainee@test.com");
                    chai.expect(res.body.data).to.be.have.property('address')
                    chai.expect(res.body.data).to.be.have.property('phone')
                    chai.expect(res.body.data).to.be.have.property('token');
                    chai.expect(res.body.data).to.be.have.property('role').to.equal("trainee");
                    chai.expect(res.body.data).to.be.have.property('isVerified').to.be.false;
                    chai.expect(res.body.data).to.not.have.property('password');
                    chai.expect(res.body.data).to.have.property('verificationToken');
                    traineeId = res.body.data._id
                    done();
                });
        });
    });

    describe("/GET Verify Email", () => {
        let user = {
            username: "Test3",
            email: "test3@test.com",
            password: "CHmod512",
            address: "123 Test St",
            phone: "1234567890",
            role: "trainer"
        };
        it("It should remove test user on init", (done) => {

            User.deleteOne({ email: "test3@test.com" }, function (err, newUser) {
                if (!err) {
                    done();
                }
            })
        });
        let userDb;
        it('Test Verify Email API - Success Case', (done) => {
            // Step 1: Sign up the user
            chai.request(baseURL)
                .post('/api/v1/user/signup-trainer')
                .send(user)
                .end(async (err, res) => {
                    chai.expect(res).to.have.status(201);

                    // Step 2: Fetch user from DB to get the verificationToken
                    userDb = await User.findOne({ email: user.email });
                    chai.expect(userDb).to.not.be.null;  // Ensure user exists
                    chai.expect(userDb.isVerified).to.be.false;  // Ensure user is not verified yet

                    // Step 3: Verify email using the token
                    chai.request(baseURL)
                        .get('/api/v1/user/verify-email')
                        .query({ email: user.email, verificationToken: userDb.verificationToken })
                        .end(async (err, res) => {
                            chai.expect(res).to.have.status(200);
                            chai.expect(res).to.be.html;
                            chai.expect(res.text).to.include("User has been successfully verified");

                            // Step 4: Check if the user is now verified
                            userDb = await User.findOne({ email: user.email });
                            chai.expect(userDb.isVerified).to.be.true;  // Ensure user is verified

                            done();
                        });
                })
        })
    });

    describe("/GET Verify Email", () => {
        let user = {
            username: "Test4",
            email: "test4@test.com",
            password: "CHmod512",
            address: "123 Test St",
            phone: "1234567890",
            role: "trainee"
        };
        it("It should remove test user on init", (done) => {

            User.deleteOne({ email: "test4@test.com" }, function (err, newUser) {
                if (!err) {
                    done();
                }
            })
        });
        let userDb;
        it('Test Verify Email API - Success Case', (done) => {
            // Step 1: Sign up the user
            chai.request(baseURL)
                .post('/api/v1/user/signup-trainee')
                .send(user)
                .end(async (err, res) => {
                    chai.expect(res).to.have.status(201);

                    // Step 2: Fetch user from DB to get the verificationToken
                    userDb = await User.findOne({ email: user.email });
                    chai.expect(userDb).to.not.be.null;  // Ensure user exists
                    chai.expect(userDb.isVerified).to.be.false;  // Ensure user is not verified yet

                    // Step 3: Verify email using the token
                    chai.request(baseURL)
                        .get('/api/v1/user/verify-email')
                        .query({ email: user.email, verificationToken: userDb.verificationToken })
                        .end(async (err, res) => {
                            chai.expect(res).to.have.status(200);
                            chai.expect(res).to.be.html;
                            chai.expect(res.text).to.include("User has been successfully verified");

                            // Step 4: Check if the user is now verified
                            userDb = await User.findOne({ email: user.email });
                            chai.expect(userDb.isVerified).to.be.true;  // Ensure user is verified

                            done();
                        });
                })
        })
    });

    describe("/POST Resend Verification Email", () => {
        let user = {
            username: "Test1",
            email: "test@test.com"
        };

        it('Test Resend Verification Email API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/user/resend-verify-email')
                .send(user)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.have.property('_id');
                    chai.expect(res.body.data).to.have.property('username').to.equal("Test1");
                    chai.expect(res.body.data).to.have.property('email').to.equal("test@test.com");
                    chai.expect(res.body.data).to.have.property('isVerified').to.be.false;
                    done();
                });
        });
    });

    describe("/POST Login", () => {
        let user = {
            emailOrUsername: "test3@test.com",
            password: "CHmod512"
        };
        it('Test Login API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/user/login')
                .send(user)
                .end((err, res) => {
                    token = res.body.data.token
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('username');
                    chai.expect(res.body.data).to.be.have.property('email').to.equal("test3@test.com");
                    chai.expect(res.body.data).to.be.have.property('phone');
                    chai.expect(res.body.data).to.be.have.property('address');
                    chai.expect(res.body.data).to.be.have.property('image');
                    chai.expect(res.body.data).to.be.have.property('role');
                    chai.expect(res.body.data).to.be.have.property('token');
                    chai.expect(res.body.data).to.not.have.property('password');
                    chai.expect(res.body.data).to.be.have.property('isVerified');

                    done();
                });
        })
    })

    describe("/POST Login", () => {
        let user = {
            emailOrUsername: "test4@test.com",
            password: "CHmod512"
        };
        it('Test Login API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/user/login')
                .send(user)
                .end((err, res) => {
                    tokenTrainee = res.body.data.token
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('username');
                    chai.expect(res.body.data).to.be.have.property('email').to.equal("test4@test.com");
                    chai.expect(res.body.data).to.be.have.property('phone');
                    chai.expect(res.body.data).to.be.have.property('address');
                    chai.expect(res.body.data).to.be.have.property('image');
                    chai.expect(res.body.data).to.be.have.property('role');
                    chai.expect(res.body.data).to.be.have.property('token');
                    chai.expect(res.body.data).to.not.have.property('password');
                    chai.expect(res.body.data).to.be.have.property('isVerified');
                    traineeId = res.body.data._id
                    done();
                });
        })
    })

    describe("/GET / (Get Profile)", () => {
        it('Test Get Profile API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/user/')
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('username');
                    chai.expect(res.body.data).to.be.have.property('email').to.equal("test3@test.com");
                    chai.expect(res.body.data).to.be.have.property('phone');
                    chai.expect(res.body.data).to.be.have.property('address');
                    chai.expect(res.body.data).to.be.have.property('image');
                    chai.expect(res.body.data).to.be.have.property('role');
                    chai.expect(res.body.data).to.not.have.property('password');
                    done();
                });
        })
    })

    describe("/PUT / (Update Profile)", () => {
        let body = {
            username: "TestUserUpdated",
            address: "Address1",
            phone: "+33 1 42 68 53 00",
            speciality: "Test speciality"
        };
        it('Test Update Profile API', (done) => {
            chai.request(baseURL)
                .put('/api/v1/user/')
                .set('x-access-token', token)
                .send(body)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    done();
                });
        })
    })

    describe("/GET User Stats", () => {
        it('Test Get User Stats API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/user/user-stats')
                .set('x-access-token', tokenTrainee)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body).to.have.property('stats');
                    chai.expect(res.body.stats).to.be.an('array'); 
                    chai.expect(res.body.stats)
                    done();
                });
        });

    });
    
});

describe("=========== Exercises ===========", () => {

    describe("Remove Test Exercise initially if existed", () => {

        it("It should remove test exercise on init", (done) => {

            Exercise.deleteOne({ name: "Test Exercise" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/POST Create Exercise", () => {
        let newExercise = {
            name: "Test Exercise",
            category: "605c72ef8c13c5001f9d27a6",  // Assuming categoryId exists
            instructions: "Perform the exercise with proper form.",
            equipments: "Dumbbells, Barbell",
            primaryFocusArea: "Strength",
            secondaryFocusArea: "Endurance",
            benefits: "Builds muscle and improves endurance.",
            media: "http://example.com/media.png",
            focusAreas: [
                { name: "Upper Body", score: 8 },
                { name: "Lower Body", score: 7 }
            ]
        };

        it('Test Create Exercise API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/exercise/')
                .set('x-access-token', token) // Use the token from the login response
                .send(newExercise)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.have.property('_id');
                    chai.expect(res.body.data).to.have.property('name').to.equal("Test Exercise");
                    chai.expect(res.body.data).to.have.property('category').to.equal(categoryId.toString());
                    chai.expect(res.body.data).to.have.property('instructions').to.equal("Perform the exercise with proper form.");
                    chai.expect(res.body.data).to.have.property('equipments').to.equal("Dumbbells, Barbell");
                    chai.expect(res.body.data).to.have.property('primaryFocusArea').to.equal("Strength");
                    chai.expect(res.body.data).to.have.property('secondaryFocusArea').to.equal("Endurance");
                    chai.expect(res.body.data).to.have.property('benefits').to.equal("Builds muscle and improves endurance.");
                    chai.expect(res.body.data).to.have.property('media').to.equal("http://example.com/media.png");
                    chai.expect(res.body.data).to.have.property('focusAreas');
                    chai.expect(res.body.data.focusAreas[0]).to.have.property('name').to.equal("Upper Body");
                    chai.expect(res.body.data.focusAreas[0]).to.have.property('score').to.equal(8);
                    chai.expect(res.body.data.focusAreas[1]).to.have.property('name').to.equal("Lower Body");
                    chai.expect(res.body.data.focusAreas[1]).to.have.property('score').to.equal(7);
                    exerciseId = res.body.data._id;
                    done();
                });
        });
    });

    describe("/GET /get-all", () => {
        it('Test Get All Exercises API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/exercise/get-all')
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.a('array');
                    done();
                });
        });
    });

    describe("/GET /:_id", () => {
        before(async () => {
            // Assuming the exercise is already created, retrieve the ID for testing
            const exercise = await Exercise.findOne({ name: "Test Exercise" });
            exerciseId = exercise._id;
        });

        it('Test Get One Exercise API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/exercise/${exerciseId}`)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.have.property('_id').eql(exerciseId.toString());
                    chai.expect(res.body.data).to.have.property('name').eql("Test Exercise");
                    done();
                });
        });
    });

    describe("Remove Test Exercise initially if existed", () => {

        it("It should remove test exercise on init", (done) => {

            Exercise.deleteOne({ name: "Updated Test Exercise" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/PUT /:_id", () => {
        it('Test Update Exercise API - Owner can edit', (done) => {
            const updatedExercise = {
                name: "Updated Test Exercise",
                instructions: "Updated instructions",
                equipments: "Updated equipment",
                primaryFocusArea: "Updated focus area",
                secondaryFocusArea: "Updated secondary focus area",
                benefits: "Updated benefits",
                media: "Updated media",
                focusAreas: [
                    { name: "Focus 1", score: 10 },
                    { name: "Focus 2" } // score will default to 0
                ]
            }

            chai.request(baseURL)
                .put(`/api/v1/exercise/${exerciseId}`)
                .set('x-access-token', token)
                .send(updatedExercise)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    done();
                });
        });

        it('Test Update Exercise API - Non-owner cannot edit', (done) => {
            const updatedExercise = {
                name: "Unauthorized Update",
                instructions: "This should fail"
            }

            chai.request(baseURL)
                .put(`/api/v1/exercise/${exerciseId}`)
                .set('x-access-token', tokenTrainee) // Using trainee token instead of trainer token
                .send(updatedExercise)
                .end((err, res) => {
                    chai.expect(res).to.have.status(403);
                    chai.expect(res.body.error).to.include('Unauthorized! You can only edit your own exercises.');
                    done();
                });
        });
    });
});

describe("=========== Workouts ===========", () => {

    describe("Remove Test Workout initially if existed", () => {

        it("It should remove test workout on init", (done) => {

            Workout.deleteOne({ name: "Test Workout" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/POST Create Workout", () => {
        let workout;
        before(() => {
            // Assuming exerciseId is already set in a global variable from the exercise test case
            workout = {
                name: "Test Workout",
                workoutInstructions: "Start with a warm-up, then proceed to the exercises.",
                exercises: [
                    { exercise: exerciseId }, // Using the global exerciseId
                    // Add another valid exerciseId here if needed, or keep it just as one
                ]
            };
        });

        it('Test Create Workout API', (done) => {
            console.log("Exercise ID used:", exerciseId);
            chai.request(baseURL)
                .post('/api/v1/workout')
                .set('x-access-token', token) // Use the token from the login response
                .send(workout)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    workoutId = res.body.data._id
                    done();
                });
        });
    });

    describe("/GET All Workouts", () => {
        it('Test Get All Workouts API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/workout')
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.an('array');
                    chai.expect(res.body.data[0]).to.be.have.property('_id');
                    chai.expect(res.body.data[0]).to.be.have.property('name');
                    chai.expect(res.body.data[0]).to.be.have.property('workoutInstructions');
                    chai.expect(res.body.data[0]).to.be.have.property('exercises');
                    done();
                });
        });
    });

    describe("Remove Test Workout initially if existed", () => {

        it("It should remove test workout on init", (done) => {

            Workout.deleteOne({ name: "Test Workout updated" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/PUT Edit Workout", () => {
        let updatedWorkout = {
            name: "Test Workout updated",
            workoutInstructions: "Updated instructions for workout.",
        };

        it('Test Edit Workout API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/workout/${workoutId}`) // Use a valid workout ID
                .set('x-access-token', token) // Use the token from the login response
                .send(updatedWorkout)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    done();
                });
        });
    });

    describe("/PUT Edit Workout Exercise Detail", () => {
        let exerciseUpdate = {
            sets: 5,
            reps: 15,
            waitTime: 90,
            exerciseInstructions: "Updated exercise instructions.",
            video: "http://example.com/updatedvideo.mp4"
        };

        it('Test Edit Workout Exercise Detail API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/workout/edit-workout-exercise-details/${workoutId}/${exerciseId}`) // Use valid IDs
                .set('x-access-token', token) // Use the token from the login response
                .send(exerciseUpdate)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data.exercises[0]).to.have.property('sets').to.equal(5);
                    chai.expect(res.body.data.exercises[0]).to.have.property('reps').to.equal(15);
                    chai.expect(res.body.data.exercises[0]).to.have.property('waitTime').to.equal(90);
                    chai.expect(res.body.data.exercises[0]).to.have.property('exerciseInstructions').to.equal("Updated exercise instructions.");
                    chai.expect(res.body.data.exercises[0]).to.have.property('video').to.equal("http://example.com/updatedvideo.mp4");
                    done();
                });
        });
    });

    describe("/GET Get Workout Details", () => {
        it('Test Get Workout Details API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/workout/get-workout-details/${workoutId}`) // Use a valid workout ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('name');
                    chai.expect(res.body.data).to.be.have.property('workoutInstructions');
                    chai.expect(res.body.data).to.be.have.property('exercises');
                    done();
                });
        });
    });
});

describe("=========== Programs ===========", () => {

    describe("Remove Test Program initially if existed", () => {

        it("It should remove test program on init", (done) => {
            Program.deleteOne({ name: "Test Program" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/POST Create Program", () => {
        let program;
        before(() => {
            program = {
                name: "Test Program",
                workouts: [
                    {
                        workout: workoutId, // Assuming this ID exists in the Workout collection
                        isOptional: false,
                        isSideQuest: false,
                        isBoss: false,
                    }
                ]
            };
        });

        it('Test Create Program API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/program')
                .set('x-access-token', token) // Use the token from the login response
                .send(program)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('name').to.equal("Test Program");
                    chai.expect(res.body.data).to.be.have.property('workouts');
                    chai.expect(res.body.data.workouts[0]).to.have.property('workout');
                    programId = res.body.data._id
                    done();
                });
        });
    });

    describe("/GET All Programs", () => {
        it('Test Get All Programs API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/program')
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.an('array');
                    chai.expect(res.body.data[0]).to.be.have.property('_id');
                    chai.expect(res.body.data[0]).to.be.have.property('name');
                    chai.expect(res.body.data[0]).to.be.have.property('workouts');
                    done();
                });
        });
    });

    describe("/GET Program by ID", () => {
        it('Test Get Program by ID API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/program/find/${programId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('name');
                    chai.expect(res.body.data).to.be.have.property('workouts');
                    done();
                });
        });
    });

    describe("Remove Test Program initially if existed", () => {

        it("It should remove test program on init", (done) => {
            Program.deleteOne({ name: "Updated Test Program" }, function (err) {
                if (!err) {
                    done();
                }
            });
        });
    });

    describe("/PUT Edit Program", () => {
        let updatedProgram
        before(() => {
            updatedProgram = {
                name: "Updated Test Program"
            };
        })
        it('Test Edit Program API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/program/${programId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .send(updatedProgram)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.be.have.property('_id');
                    chai.expect(res.body.data).to.be.have.property('name').to.equal("Updated Test Program");
                    done();
                });
        });
    });

    describe("/POST Generate Program Link", () => {
        it('Test Generate Program Link API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/program/generate-link')
                .set('x-access-token', token) // Use the token from the login response
                .send({ program_id: programId }) // Use a valid program ID
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    done();
                });
        });
    });

    describe("/PUT Publish Program", () => {
        it('Test Publish Program API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/program/publish/${programId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    done();
                });
        });
    });

    describe("/GET Unique Code for Program", () => {
        it('Test Get Unique Code for Program API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/program/get-unique-code/${programId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.data).to.have.property('uniqueCode'); // Check that uniqueCode exists
                    uniqueCode = res.body.data.uniqueCode
                    done();
                });
        });
    });

});

describe("=========== Participants ===========", () => {

    describe("/POST Join Program", () => {
        let joinRequestBody;
        before(() => {
            joinRequestBody = {
                uniqueCode: uniqueCode
            };
        })
        it('Test Join Program API', (done) => {
            chai.request(baseURL)
                .post('/api/v1/participant/join')
                .set('x-access-token', tokenTrainee) // Use the token from the login response
                .send(joinRequestBody)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    participantId = res.body.data._id
                    traineeId = res.body.data.trainee
                    done();
                });
        });

    });

    describe("/PUT Edit Participant Workouts", () => {
        let editRequestBody = {
            workouts: [
                {
                    workout: workoutId, // Use a valid workout ID
                    exercises: [
                        {
                            exercise: exerciseId, // Use a valid exercise ID
                            videoUrls: [
                                "https://new-video-url-1.com",
                                "https://new-video-url-2.com"
                            ]
                        }
                    ]
                }
            ]
        };

        it('Test Edit Participant Workouts API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/participant/${participantId}`) // Use a valid participant ID
                .set('x-access-token', tokenTrainee) // Use the token from the login response
                .send(editRequestBody)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    done();
                });
        });
    });

    describe("/PUT Review Workout", () => {
        it('Test Review Workout API', (done) => {
            chai.request(baseURL)
                .put(`/api/v1/participant/review-workout/${participantId}`) // Use the valid participant ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data.workouts).to.be.an('array');

                    // Check if all workouts are marked as completed
                    res.body.data.workouts.forEach(workout => {
                        chai.expect(workout.status).to.equal('completed');
                    });

                    done();
                });
        });

    });

    describe("/GET All Workout Participants", () => {
        it('Test Get All Workout Participants API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/participant/workout/${workoutId}`)
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data).to.be.an('array');

                    // Check if each participant has the expected properties
                    res.body.data.forEach(participant => {
                        chai.expect(participant).to.have.property('trainee');
                        chai.expect(participant).to.have.property('workouts');
                        chai.expect(participant.workouts).to.be.an('array');
                    });

                    done();
                });
        });

    });

    describe("/GET All Participant Workouts", () => {
        it('Test Get All Participant Workouts API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/participant/')
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data).to.be.an('array');

                    // Check if each participant has the expected properties
                    res.body.data.forEach(participant => {
                        chai.expect(participant).to.have.property('program'); // Program info should be present
                        chai.expect(participant).to.have.property('workouts'); // Workouts should be present
                        chai.expect(participant.workouts).to.be.an('array'); // Ensure workouts is an array
                    });

                    done();
                });
        });
    });

    describe("/GET All Participant Workouts by Status", () => {
        const status = 'completed';

        it('Test Get All Participant Workouts by Status API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/participant/status/${status}`)
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data).to.be.an('array');

                    // Check if each participant has workouts with the specified status
                    res.body.data.forEach(participant => {
                        chai.expect(participant.workouts).to.be.an('array'); // Ensure workouts is an array
                        participant.workouts.forEach(workout => {
                            chai.expect(workout).to.have.property('status', status); // Check if workout status matches
                        });
                    });

                    done();
                });
        });

    });

    describe("/GET Participant List by Program ID", () => {

        it('Test Get Participant List by Program ID API', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/participant/participant-list/${programId}`)
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    done();
                });
        });

    });

    describe("/GET Participant to Review list", () => {
        it('Test Get Participants in Review API', (done) => {
            chai.request(baseURL)
                .get('/api/v1/participant/participant-review')
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data).to.be.an('array');
                    done();
                });
        });
    });

    describe("/GET Trainee Programs Joined", () => {
        it('should return all programs joined by the trainee', (done) => {
            chai.request(baseURL)
                .get('/api/v1/participant/programs-joined')
                .set('x-access-token', token) // Use a valid trainer token
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.have.property('data').that.is.an('array');
                    res.body.data.forEach(participant => {
                        chai.expect(participant).to.have.property('program');
                        chai.expect(participant).to.have.property('trainee');
                        chai.expect(participant.trainee).to.have.property('name');
                        chai.expect(participant.trainee).to.have.property('email');
                    });
                    done();
                });
        });
    });

    describe("/GET Trainer Stats", () => {
        it('should return trainer statistics successfully', (done) => {
            chai.request(baseURL)
                .get(`/api/v1/participant/trainer-stats/${trainerId}`) // Replace with a valid trainer ID
                .set('x-access-token', token) // Use a valid trainer token
                .end((err, res) => {
                    chai.expect(res).to.have.status(201);
                    chai.expect(res.body).to.have.property('data');
                    chai.expect(res.body.data).to.have.property('trainerName');
                    chai.expect(res.body.data).to.have.property('traineeImage');
                    chai.expect(res.body.data).to.have.property('trainerSpeciality');
                    chai.expect(res.body.data).to.have.property('totalWorkouts').that.is.a('number');
                    chai.expect(res.body.data).to.have.property('totalTrainees').that.is.a('number');
                    chai.expect(res.body.data).to.have.property('averageTraineeRating').that.is.a('string');
                    done();
                });
        });
    });

    describe("/DELETE Delete Participant", () => {
        it('Test Delete Participant API', (done) => {
            chai.request(baseURL)
                .delete(`/api/v1/participant/${participantId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.message).to.equal('Participant deleted successfully');
                    done();
                });
        });
    });
})

describe("=========== Delete Exercise ===========", () => {
    describe("/DELETE /:_id", () => {
        it('Test Delete Exercise API - Non-owner cannot delete', (done) => {
            chai.request(baseURL)
                .delete(`/api/v1/exercise/${exerciseId}`)
                .set('x-access-token', tokenTrainee) // Using trainee token instead of trainer token
                .end((err, res) => {
                    chai.expect(res).to.have.status(403);
                    chai.expect(res.body.error).to.include('Unauthorized! You can only delete your own exercises.');
                    done();
                });
        });

        it('Test Delete Exercise API - Owner can delete', (done) => {
            chai.request(baseURL)
                .delete(`/api/v1/exercise/${exerciseId}`)
                .set('x-access-token', token)
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.have.property('message').eql('Exercise deleted successfully');
                    done();
                });
        });
    });
})

describe("=========== Delete Workout ===========", () => {
    describe("/DELETE Delete Workout", () => {
        it('Test Delete Workout API', (done) => {
            chai.request(baseURL)
                .delete(`/api/v1/workout/${workoutId}`) // Use a valid workout ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.message).to.equal('Workout deleted successfully');
                    done();
                });
        });
    });
})

describe("=========== Delete Program ===========", () => {
    describe("/DELETE Delete Program", () => {
        it('Test Delete Program API', (done) => {
            chai.request(baseURL)
                .delete(`/api/v1/program/${programId}`) // Use a valid program ID
                .set('x-access-token', token) // Use the token from the login response
                .end((err, res) => {
                    chai.expect(res).to.have.status(200);
                    chai.expect(res.body).to.be.a('object');
                    chai.expect(res.body.message).to.equal('Program deleted successfully');
                    done();
                });
        });
    });
})




