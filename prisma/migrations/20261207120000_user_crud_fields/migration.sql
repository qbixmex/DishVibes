-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('user', 'admin');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "imageUrl" VARCHAR(500),
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "passwordHash" VARCHAR(255),
ADD COLUMN     "roles" "UserRole"[] DEFAULT ARRAY['user']::"UserRole"[],
ADD COLUMN     "username" VARCHAR(100),
ALTER COLUMN "email" SET DATA TYPE VARCHAR(120);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
