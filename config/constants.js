'use strict'

    /*
    |--------------------------------------------------------------------------
    | Application Constants
    |--------------------------------------------------------------------------
    |
    | Documentation for application constants is crucial for maintaining and
    | understanding your codebase. Properly documented constants help developers
    | work more efficiently, reduce errors, and improve the overall quality of
    | your code. Below is an example of how you can document application 
    | constants effectively:
    */

//JWT
exports.JWT_EXPIRES_IN = '30d';

//All user roles
exports.USER_ROLE_ADMIN = 'admin';
exports.USER_ROLE_PLAYER = 'player';
exports.USER_ROLES = [
    exports.USER_ROLE_ADMIN,
    exports.USER_ROLE_PLAYER
]

//Skill points to upgrade levels
exports.SKILL_POINTS_REQUIRED_FOR_PUNCH_LEVEL = 50;
exports.SKILL_POINTS_REQUIRED_FOR_KICK_LEVEL = 50;
exports.SKILL_POINTS_REQUIRED_FOR_SPECIAL_MOVE = 100;

// Skill points awarded for different workout types
exports.SKILL_POINTS_DEFAULT = 10;
exports.SKILL_POINTS_MINIGAME = 5;
exports.SKILL_POINTS_OPTIONAL = 5;
exports.SKILL_POINTS_SIDEQUEST = 7;
exports.SKILL_POINTS_BOSS = 25;

//File
exports.FILE_SIZE  = 500000000; // 500MB — for video/document uploads
exports.IMAGE_SIZE =  10000000; // 10MB  — for image uploads