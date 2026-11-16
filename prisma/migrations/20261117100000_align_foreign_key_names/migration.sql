-- RenameForeignKey
ALTER TABLE "BlogApplication" RENAME CONSTRAINT "BlogApplication_reviewer_fkey" TO "BlogApplication_reviewedById_fkey";

-- RenameForeignKey
ALTER TABLE "BlogArticle" RENAME CONSTRAINT "BlogArticle_author_fkey" TO "BlogArticle_authorId_fkey";

-- RenameForeignKey
ALTER TABLE "BloggerNameChange" RENAME CONSTRAINT "BloggerNameChange_profile_fkey" TO "BloggerNameChange_profileId_fkey";

-- RenameForeignKey
ALTER TABLE "BloggerNameChange" RENAME CONSTRAINT "BloggerNameChange_reviewer_fkey" TO "BloggerNameChange_reviewedById_fkey";

-- RenameForeignKey
ALTER TABLE "BloggerProfile" RENAME CONSTRAINT "BloggerProfile_user_fkey" TO "BloggerProfile_userId_fkey";