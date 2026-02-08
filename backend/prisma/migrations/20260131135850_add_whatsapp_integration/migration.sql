-- CreateTable
CREATE TABLE "whatsapp_business_phones" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "twilioSid" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "whatsapp_business_phones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whatsapp_conversations" (
    "id" TEXT NOT NULL,
    "whatsappPhone" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'GREETING',
    "context" JSONB,
    "lastMessageAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "whatsapp_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whatsapp_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "whatsapp_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "whatsapp_business_phones_phoneNumber_key" ON "whatsapp_business_phones"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "whatsapp_business_phones_businessId_key" ON "whatsapp_business_phones"("businessId");

-- CreateIndex
CREATE INDEX "whatsapp_business_phones_phoneNumber_idx" ON "whatsapp_business_phones"("phoneNumber");

-- CreateIndex
CREATE INDEX "whatsapp_conversations_whatsappPhone_idx" ON "whatsapp_conversations"("whatsappPhone");

-- CreateIndex
CREATE INDEX "whatsapp_conversations_businessId_idx" ON "whatsapp_conversations"("businessId");

-- CreateIndex
CREATE INDEX "whatsapp_conversations_lastMessageAt_idx" ON "whatsapp_conversations"("lastMessageAt");

-- CreateIndex
CREATE UNIQUE INDEX "whatsapp_conversations_whatsappPhone_businessId_key" ON "whatsapp_conversations"("whatsappPhone", "businessId");

-- CreateIndex
CREATE INDEX "whatsapp_messages_conversationId_idx" ON "whatsapp_messages"("conversationId");

-- CreateIndex
CREATE INDEX "whatsapp_messages_createdAt_idx" ON "whatsapp_messages"("createdAt");

-- AddForeignKey
ALTER TABLE "whatsapp_business_phones" ADD CONSTRAINT "whatsapp_business_phones_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "whatsapp_conversations" ADD CONSTRAINT "whatsapp_conversations_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "whatsapp_messages" ADD CONSTRAINT "whatsapp_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "whatsapp_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
