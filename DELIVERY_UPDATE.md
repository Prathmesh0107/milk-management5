# Milk Manager delivery update

## Buffalo milk voice commands

Try “Yogesh Raut 2 litre mashi ch dudh”, “Yogesh Raut 2 litre bufflow milk” or “योगेश राऊत दोन लिटर म्हशीचं दूध”. Use an active product with Buffalo in the category or name. If you have several matching products, say the brand too. The update uses the existing database.

## Voice spelling update

Test with demo records before deployment. The microphone transcript may still show the original spelling. Check the saved customer and amount. Use Undo last & stop if the match is wrong.

- “शितल सावंत दोन लिटर दूध काऊ” matches Sheetal Sawant or Shital Savant and a cow product. Make sure the product name or category identifies cow milk. If multiple products match, the app uses the single planned product only when it is among the matches.
- “Yogesh Rawat 2 litre milk” can match Yogesh Raut. The app treats Raut and Rawat as alternatives for any full name with the same preceding words. Both people can be real customers. If both appear on today’s list, choose manually. If one is missing from the list, verify the saved name carefully.
- Saying just milk or दूध after a quantity waits up to 3.5 seconds for a brand. It uses the one product planned for today with the spoken quantity. With no single active scheduled product, include a brand. A bare quantity alone does not save.

## Mixed-language speech update

If you already use the Marathi voice release with migration 009, deploy only the updated frontend. Keep your existing Render settings. No new SQL or API keys are required for this update.

Select your main speaking language. Try “Yogesh Raut ko do litre Hutatma ka doodh de do” or “योगेश Raut ला 2 litre हुतात्मा milk द्या”. The app accepts mixed text, while the browser uses one primary recognition language. The text preview can change as you speak. A short automatic microphone restart preserves finalized words. Automatic saving waits for a pause of 0.65 seconds after a complete command. Incomplete commands get up to 3.5 seconds between final fragments. Unconfirmed words are previewed only. Wait for the saved count or error before starting another customer. If the words look wrong, change the microphone language and try again. If they look correct, check the displayed reason and today’s pending list.

## Upgrading from older versions

This release builds on the 008 locking version. It contains the full project and needs one new database migration if 008 is already installed.

## Install

1. Back up your Supabase database and test in staging. In the SQL Editor run the read-only check below.
2. If `has_008` is true and both 009 columns are false, run `supabase/migrations/009_delivery_corrections.sql` once. If all are true, skip the migration. If 008 is missing, check the README for the order of earlier scripts. If only part of 009 appears, check the existing schema before making changes.
3. Copy the updated source into the application repository. Keep your own environment settings. Deploy the frontend after the database upgrade. Render uses Node 22.22.2, `npm ci --include=dev && npm run build`, and the publish directory `dist`. Existing Supabase settings stay the same. No extra API key is needed.
4. Reload the app on each phone and try a demo delivery over HTTPS.

```sql
select to_regprocedure('public.save_delivery_locked(uuid,integer,text,jsonb,text)') is not null as has_008,
       to_regprocedure('public.correct_delivery(uuid,integer,uuid,integer,jsonb,text)') is not null as has_009_function,
       exists(select from information_schema.columns
              where table_schema='public' and table_name='delivery_items'
              and column_name='packet_ml_at_delivery') as has_009_size;
```

009 adds a packet volume snapshot and a correction function. The script runs in one transaction. It initializes existing delivered packets from the product size available at upgrade time. If historical packaging changed, pre-upgrade litres may be estimates. Prices, delivered quantities, payments and saved bills are left intact. Products without a recorded packet size still contribute packet counts and sales value. Set accurate sizes in Products before upgrading if possible. New packet sizes are captured on confirmation. For a different pack size, use a separate product to keep existing records clear.

## Hands-free auto-save

On a supported browser over HTTPS, open Deliveries for today, generate the delivery list if needed, select the speech language and tap **Start auto-save** once. Allow microphone access. Keep the page open and visible. Say one order at a time and pause after the brand. For example, say “Prathmesh 2 liter milk Hutatma”. With a 500 ml Hutatma packet at ₹41, the saved delivery is four packets for ₹164. The next customer can speak as soon as the previous utterance is complete. Check the saved count and latest amount.

This mode saves a single product as the full actual delivery for that customer. It does not add the other planned products. For multiple items use **Voice entry** and review the complete order. The existing negotiated rate, if applicable, overrides the product price. WhatsApp stays manual.

The app checks the full name or a unique first name on the day's list. It accepts common Marathi and English spellings across scripts. Try “योगेश राऊत दोन लिटर मिल्क हुतात्मा” with Yogesh Raut pending and Hutatma 500 ml available. This should give four packets. If the customer's stored name includes a middle name, use their complete stored name or a unique first name. Spelling variations may still need review. The app distinguishes missing customers from duplicate names. This includes completed stops when checking ambiguity. An eligible pending stop and one matching active product with an exact quantity conversion are required. If the first name is shared, repeat the whole order with the full name. No approval tap is needed. A plausible transcription can still be wrong. Check the last saved line and use **Undo last & stop** if needed. Earlier entries can be corrected using Edit, Undo or Move on the delivery card.

**Stop mic** ends listening and discards queued speech. A save already submitted may finish. Backgrounding the page stops listening. The app attempts to restart recognition when the browser ends a session, but the browser may require another tap. Audio handling depends on the browser's speech service. If auto-save is unavailable, use Voice entry or manual controls. Test with demo records on the actual phones before using it on a route.

## Voice entry with review

Open **Deliveries** and select the date. Use **Generate list** if required. Choose **Voice entry**, select the language, then tap **Speak**. Use one name, one quantity with a unit and one product per command. Examples for an eligible pending customer include the following.

- “Prathmesh Sapkal 2 litres cow milk”
- “अमित पाटील दोन पॅकेट म्हशीचे दूध”
- “अमित पाटिल दो पैकेट भैंस का दूध”

Check the text and correct it if needed. Similar spellings and matching first names need a manual choice. Select the brand and size if several products match. If two litres can be supplied as either four 500 ml packets or two 1 L packets, the app asks which product to use. It never rounds a quantity to fit a packet.

Tap **Review delivery**, check the date, address, product, quantity and price, then tap **Confirm delivered**. Review replaces the planned quantities with the spoken item. Add any other products in the review form before confirming. Voice entry only fills pending deliveries. It cannot overwrite an existing delivery.

The browser supplies recognition and may send speech to its own service. This build sends no audio to Supabase and stores no transcript. The app uses no paid speech or language-model API. Recognition, language support and connectivity depend on the phone and browser. Type the command or use ordinary delivery controls if voice is unavailable.

## Correct mistakes

| Situation | Action | Effect |
| --- | --- | --- |
| Wrong number of packets or litres | Edit, change the quantity and save | The existing line keeps its saved price. |
| Wrong product | Edit, remove the wrong item, add the correct product and save | Newly confirmed items use the applicable price. Stock follows actual quantities. |
| Wrong customer in the app | Move to another customer, select a pending customer on the same date, check the new total and confirm | The destination uses its own applicable rate at correction time. The original stop becomes Pending. Product quantities and delivery time move together. Stock is counted once. |
| Accidental delivery or skip | Undo, then Return to pending | Removes the delivered quantities and their sales value. The planned quantities remain available. |
| Correct recipient already has a delivery | Check both records and correct the exact quantities manually | A move cannot overwrite or merge an existing delivery. |
| Customer physically received milk by mistake | Verify whether it was returned or kept before correcting the app | Undo only when stock should be restored. Record any discarded milk using the stock wastage field. |

Moves and undos check both record versions, business, worker assignment, demo batch and billing locks where applicable. An active monthly bill blocks a change. Resolve it through the existing billing procedure before correcting the record. Directly linked, unreversed payments block an undo or move. Customer-level payments stay on the original account. Verify any collection separately. Corrections retain an audit history. An old WhatsApp message may already have been sent and cannot be recalled by the app. The corrected message waits for manual sending.

## Read today's totals

Home shows today in India time. Deliveries shows the selected day even while filtering the customer list. The litre total includes loose milk and the known volume of delivered packets. The packet count is shown alongside it. Expand **By product** for the breakdown. Unknown packet sizes are flagged.

The sales value uses actual quantities at each saved rate, rounded per line, in rupees. It is separate from payments collected, procurement expense and fixed subscription fees. Owners and admins see the daily sales amount. Workers see quantities. Pending, skipped, absent, paused and unvisited records contribute zero.

## Verification and phone check

The release was checked with a local production build, Node logic tests, Vitest component tests, PostgreSQL 17 with the local Supabase auth shim, and mobile-width Chromium checks with simulated speech and API responses. No hosted database was changed.

Before using real customer data, test microphone permission, denial, cancellation, local names and repeated voice entries on the actual Android Chrome and iPhone Safari devices. Try a duplicate name and two sizes of the same product. Confirm that cancelling makes no entry. Save one delivery, edit its quantity, move it and undo it. Check stock, delivery totals and the monthly estimate after each step.
