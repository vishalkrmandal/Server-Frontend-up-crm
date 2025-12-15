// Frontend/src/pages/client/copy/TermsConditions.tsx
import { ArrowLeft, FileText, AlertTriangle, Shield, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TermsConditions = () => {
    const navigate = useNavigate();
    const siteName = import.meta.env.VITE_SITE_NAME;

    return (
        <div className="p-6 max-w-4xl mx-auto min-h-screen">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => navigate('/client/copy-trading/rating')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                        <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Terms and Conditions</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">{siteName} Copy Trading Service Agreement</p>
                    </div>
                </div>
            </div>

            {/* Warning Banner */}
            <div className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4 mb-8">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                    <div>
                        <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Important Notice</h3>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                            Please read these terms carefully before using the {siteName} Copy service. By clicking "Start Copying", you agree to these terms and conditions.
                        </p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-8 py-6 space-y-8">

                    {/* Introduction */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Service Overview</h2>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                            {siteName} Copy (hereinafter referred to as the "Service") is a service that allows traders (hereinafter referred to as "Copiers") to copy trades from other traders (hereinafter referred to as "Masters"). This service is activated by clicking the "Start Copying" button.
                        </p>
                    </section>

                    {/* Requirements */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">1. Requirements for Copiers</h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">In order for a copier to apply for the use of the service, the following requirements must be met:</p>
                        <ul className="space-y-2 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">1.1.</span>
                                Registration and login as a customer on the {siteName} website
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">1.2.</span>
                                Depositing funds into the wallet
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">1.3.</span>
                                Starting the copying process
                            </li>
                        </ul>
                    </section>

                    {/* Copier Rights */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">2. Copier Rights</h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">The copier is entitled to the following:</p>
                        <ul className="space-y-3 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">2.1.</span>
                                Copy any number of masters (the copy area lists all current subscriptions)
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">2.2.</span>
                                Any copied trade can be manually closed at any time in the copier area
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">2.3.</span>
                                Terminate a Master's subscription and terminate copying of a Master's trades by clicking the "Stop Copying" button. To terminate a subscription, all trades of the Copier must be closed. After termination of the subscription, all funds invested in the Master, as well as any profits, will be returned to the Copier's wallet.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">2.4.</span>
                                Specify the copy share size for each individual master. This option is explained in more detail in Section 4.4 of these Terms and Conditions.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">2.5.</span>
                                Add support funds to protect the investment from unexpected market movements. These funds are used to support the copy trader's trading strategy during market fluctuations and do not directly affect profits.
                            </li>
                        </ul>
                    </section>

                    {/* Trading Process */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">3. Process for Opening Copied Trades</h2>
                        <ul className="space-y-3 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.1.</span>
                                The Copier copies only those trades that the Master enters into after the Master has subscribed to the Service.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.2.</span>
                                Stop-loss/take-profit orders are not displayed in the copier area, but when these orders are triggered in the master's account, the copied trades are also closed out.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.3.</span>
                                After subscribing to a Master, the copier will specify the amount to be debited from the wallet and credited to the selected Master. These funds and your profit will be returned to your wallet when you stop copying the Master.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.4.</span>
                                The copying party can choose whether to copy the master's orders in the same ratio (1x), double ratio (2x), triple ratio (3x), or any other ratio. The copying mode and the investment required to start the copying process are selected at the time of registration with the master.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.5.</span>
                                The copier's leverage ratio is 1:500. Copiers wishing to adjust the leverage ratio must contact {siteName} Customer Support.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.6.</span>
                                Once the service is activated, trades will be transferred to the copier's account, regardless of whether the account holder is logged into the account or not.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.7.</span>
                                The copier's order is executed following the order (buy or sell) on the master's account. When the master places an order, a signal to open an order is triggered on the copier's account. The copier's order is executed at the market price. The same mechanism applies to closing the order. Therefore, the execution prices of these orders may differ. In addition, the number of copiers following this master may affect the execution time.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">3.8.</span>
                                In case of significant delays in opening and closing orders due to technical reasons, the Service may cancel the Copiers' orders without prior notice.
                            </li>
                        </ul>
                    </section>

                    {/* Trading Restrictions */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">4. Trading Restrictions</h2>
                        <ul className="space-y-3 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">4.1.</span>
                                The minimum volume of a copied trade is 0.01 lot, and the maximum volume of a copied trade is 100 lots.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">4.2.</span>
                                The minimum volume for copied orders is 0.01 lots. However, copied orders with a volume of less than 0.004 lots will be rejected, while copied trades with a volume of 0.004 lots or more will be rounded to 0.01 lots.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">4.3.</span>
                                The volume of an order is rounded to the nearest hundredth of the decimal place (the second decimal place). For example, if the copying party copies an order for 0.324 lots, the order will be rounded down to 0.32 lots. If the copying party copies an order for 0.326 lots, the order will be rounded up to 0.33 lots.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">4.4.</span>
                                If the copied trading volume, after calculation, is greater than 100 lots, the trade will not be opened on the copying account.
                            </li>
                        </ul>
                    </section>

                    {/* Commission Structure */}
                    <section className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2 mb-4">
                            <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">8. Commission Structure</h2>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                            The master determines the commission for copying orders. The commission can range from 0% to 50% of the copier's profit. Commissions accrued within a week are paid to the master's wallet on Sundays.
                        </p>
                    </section>

                    {/* Service Fees */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">13. Service Fee</h2>
                        <ul className="space-y-3 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">13.1.</span>
                                The copier service fee (hereinafter "Service Fee") is included in the spread as a surcharge of 0.2 pips.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">13.2.</span>
                                The service fee for Master Traders is 12% of the commission the Master Trader receives from the copiers.
                            </li>
                        </ul>
                    </section>

                    {/* Copy Trading Bonus */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">14. Copytrading Bonus</h2>
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg mb-4">
                            <p className="text-green-800 dark:text-green-200 font-medium">50% bonus on funds invested when starting to copy a master!</p>
                        </div>
                        <ul className="space-y-2 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">14.1.</span>
                                The bonus is 50% of the funds invested when starting to copy the master.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">14.2.</span>
                                The bonus can only be used once for a specific Master during the promotional period.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">14.3.</span>
                                The bonus cannot be used for existing investments.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">14.4.</span>
                                The bonus is non-cashable and is not considered a fixed part of the copier's investment.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">14.5.</span>
                                If the capital of the copying account falls below the bonus amount, the bonus will be canceled.
                            </li>
                        </ul>
                    </section>

                    {/* Free Trial */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">15. Free Trial</h2>
                        <ul className="space-y-2 ml-6">
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">15.1.</span>
                                Master Traders can activate and deactivate the free trial at any time.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">15.2.</span>
                                The free trial is automatically activated when copiers copy the master account, provided the Master Trader grants the possibility of a free test for this Master Account and the copier has not yet activated the free trial in connection with this master account.
                            </li>
                            <li className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">15.3.</span>
                                After the free trial period ends, the previous terms and conditions, including the fees, will apply to the copier subscription.
                            </li>
                        </ul>
                    </section>

                    {/* Risk Warning */}
                    <section className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-6 rounded-lg">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">Risk Warning</h3>
                                <p className="text-red-700 dark:text-red-300 leading-relaxed">
                                    <strong>Please note that master accounts may contain both profit and loss positions.</strong> Copy trading involves significant risk and may not be suitable for all investors. Past performance is not indicative of future results. You should carefully consider your investment objectives, level of experience, and risk appetite before engaging in copy trading.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Contact Information */}
                    <section className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Contact & Support</h2>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                            For questions regarding these terms and conditions or the {siteName} Copy service, please contact our customer support team. The Service reserves the right to modify these Terms and Conditions at any time without prior notice. Such modifications will become effective upon publication on the Service website.
                        </p>
                    </section>
                </div>

                {/* Footer */}
                <div className="px-8 py-4 bg-card border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Last updated: {new Date().toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                        <button
                            onClick={() => navigate('/client/copy-trading/rating')}
                            className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                        >
                            Back to Masters
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsConditions;